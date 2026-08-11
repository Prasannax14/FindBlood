from donors.models import DonorProfile, BloodGroup
from hospitals.models import BloodBankProfile, BloodInventory
from locations.models import District, City

# Compatibility rules: Which donor blood group can donate to requested recipient group
# Recipient blood group -> list of compatible donor blood groups
BLOOD_COMPATIBILITY_MATRIX = {
    'A+': ['A+', 'A-', 'O+', 'O-'],
    'A-': ['A-', 'O-'],
    'B+': ['B+', 'B-', 'O+', 'O-'],
    'B-': ['B-', 'O-'],
    'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], # Universal recipient
    'AB-': ['AB-', 'A-', 'B-', 'O-'],
    'O+': ['O+', 'O-'],
    'O-': ['O-'], # Universal donor
}

class MatchingEngine:
    @staticmethod
    def is_compatible(donor_group: str, recipient_group: str) -> bool:
        if not donor_group or not recipient_group:
            return False
        compatible_donors = BLOOD_COMPATIBILITY_MATRIX.get(recipient_group.upper(), [])
        return donor_group.upper() in compatible_donors

    @classmethod
    def match_donors(cls, requested_group: str, district_id=None, district_name=None, city_id=None, urgency='NORMAL', limit=20):
        """
        Finds and scores available donors based on blood compatibility, location proximity, availability, and urgency.
        """
        donors = DonorProfile.objects.filter(availability_status=DonorProfile.Availability.AVAILABLE)
        matches = []

        for donor in donors:
            # Check blood compatibility
            if not cls.is_compatible(donor.blood_group, requested_group):
                continue

            score = 0.0

            # 1. Compatibility scoring
            if donor.blood_group.upper() == requested_group.upper():
                score += 50.0  # Exact match
            else:
                score += 35.0  # Compatible match

            # 2. Location scoring
            if city_id and donor.city_id == int(city_id):
                score += 35.0
            elif district_id and donor.district_id == int(district_id):
                score += 25.0
            elif district_name and donor.district and donor.district.name.lower() == district_name.lower():
                score += 25.0
            else:
                score += 10.0  # State-level match

            # 3. Donor verification & experience bonus
            if donor.verification_status == DonorProfile.VerificationStatus.VERIFIED:
                score += 10.0
            score += min(donor.total_donations * 2, 10)  # Max 10 points for active donors

            # 4. Urgency weight multiplier
            if urgency.upper() == 'EMERGENCY':
                score *= 1.4
            elif urgency.upper() == 'URGENT':
                score *= 1.2

            matches.append({
                'donor_id': donor.id,
                'donor_name': donor.user.get_full_name() or donor.user.username,
                'display_name': f"{donor.user.first_name or 'Donor'} {donor.user.last_name[0] + '.' if donor.user.last_name else ''}",
                'blood_group': donor.blood_group,
                'district_name': donor.district.name if donor.district else '',
                'city_name': donor.city.name if donor.city else '',
                'availability_status': donor.get_availability_status_display(),
                'verification_status': donor.verification_status,
                'match_score': round(score, 1),
                'is_exact_match': donor.blood_group.upper() == requested_group.upper(),
            })

        # Sort by match score descending
        matches.sort(key=lambda x: x['match_score'], reverse=True)
        return matches[:limit]

    @classmethod
    def match_blood_banks(cls, requested_group: str, district_id=None, district_name=None, limit=10):
        """
        Finds blood banks with available units of compatible blood.
        """
        inventories = BloodInventory.objects.filter(units_available__gt=0).select_related('blood_bank', 'hospital')
        results = []

        for inv in inventories:
            if not cls.is_compatible(inv.blood_group, requested_group):
                continue

            org = inv.blood_bank or inv.hospital
            if not org:
                continue

            score = 0.0
            if inv.blood_group.upper() == requested_group.upper():
                score += 50.0
            else:
                score += 30.0

            org_district = org.district.name if org.district else ''
            if district_id and org.district_id == int(district_id):
                score += 35.0
            elif district_name and org_district.lower() == district_name.lower():
                score += 35.0
            else:
                score += 15.0

            results.append({
                'inventory_id': inv.id,
                'organization_name': org.name,
                'organization_type': 'Blood Bank' if inv.blood_bank else 'Hospital',
                'blood_group': inv.blood_group,
                'units_available': inv.units_available,
                'district_name': org_district,
                'phone': org.phone,
                'emergency_helpline': org.emergency_helpline,
                'last_updated_human': inv.last_updated.strftime("%Y-%m-%d %H:%M"),
                'match_score': round(score, 1),
            })

        results.sort(key=lambda x: x['match_score'], reverse=True)
        return results[:limit]
