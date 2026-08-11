import os
import sys
import django

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'findblood.settings')
django.setup()

from django.contrib.auth import get_user_model
from locations.models import Country, State, District, City
from donors.models import DonorProfile, BloodGroup, DonationRecord
from requests.models import BloodRequest, RequestResponse
from hospitals.models import HospitalProfile, BloodBankProfile, BloodInventory, VerificationStatus
from notifications.models import Notification
from datetime import date, timedelta

User = get_user_model()

def seed_database():
    print("[+] Seeding FindBlood Database with Tamil Nadu data...")

    # 1. Locations
    india, _ = Country.objects.get_or_create(name='India', code='IN')
    tn, _ = State.objects.get_or_create(country=india, name='Tamil Nadu', code='TN')

    tn_districts = [
        'Chennai', 'Coimbatore', 'Salem', 'Erode', 'Tiruppur', 'Madurai', 'Tiruchirappalli',
        'Thanjavur', 'Vellore', 'Tirunelveli', 'Dindigul', 'Kanchipuram', 'Cuddalore',
        'Nagapattinam', 'Namakkal', 'Nilgiris', 'Pudukkottai', 'Ramanathapuram', 'Sivaganga',
        'Tenkasi', 'Theni', 'Thoothukudi', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur',
        'Ranipet', 'Tirupattur', 'Chengalpattu', 'Kallakurichi', 'Mayiladuthurai', 'Karur',
        'Perambalur', 'Ariyalur', 'Krishnagiri', 'Dharmapuri', 'Kanyakumari', 'Virudhunagar', 'Villupuram'
    ]

    district_objs = {}
    for d_name in tn_districts:
        d_obj, _ = District.objects.get_or_create(state=tn, name=d_name)
        district_objs[d_name] = d_obj

    # Seed sample cities
    sample_cities = [
        ('Salem', 'Fairlands'), ('Salem', 'Hasthampatti'), ('Salem', 'Suramangalam'),
        ('Chennai', 'Adyar'), ('Chennai', 'Anna Nagar'), ('Chennai', 'T. Nagar'),
        ('Coimbatore', 'Peelamedu'), ('Coimbatore', 'RS Puram'), ('Coimbatore', 'Gandhipuram'),
        ('Madurai', 'KK Nagar'), ('Madurai', 'Anna Nagar'),
        ('Tiruchirappalli', 'Thillai Nagar'), ('Tiruchirappalli', 'Srirangam'),
        ('Erode', 'Perundurai'), ('Erode', 'Bhavani'),
        ('Tiruppur', 'Avinashi Road'), ('Tirupattur', 'Ambur')
    ]

    city_objs = {}
    for dist_name, city_name in sample_cities:
        if dist_name in district_objs:
            c_obj, _ = City.objects.get_or_create(district=district_objs[dist_name], name=city_name)
            city_objs[f"{dist_name}_{city_name}"] = c_obj

    # 2. Users & Admin
    admin_user, _ = User.objects.get_or_create(
        username='admin',
        defaults={'email': 'admin@findblood.tn.gov.in', 'first_name': 'Platform', 'last_name': 'Admin', 'role': User.Role.ADMIN, 'is_staff': True, 'is_superuser': True}
    )
    admin_user.set_password('admin123')
    admin_user.save()

    # Donors
    donors_data = [
        ('karthik_tn', 'Karthik', 'Raja', 'karthik@gmail.com', 'O+', 'Salem', 'Fairlands', 5),
        ('anitha_cbe', 'Anitha', 'Sundaram', 'anitha@gmail.com', 'A+', 'Coimbatore', 'Peelamedu', 8),
        ('vijay_chn', 'Vijay', 'Kumar', 'vijay@gmail.com', 'B+', 'Chennai', 'Anna Nagar', 12),
        ('divya_mdu', 'Divya', 'Narayanan', 'divya@gmail.com', 'O-', 'Madurai', 'KK Nagar', 3),
        ('suresh_erd', 'Suresh', 'Babu', 'suresh@gmail.com', 'AB+', 'Erode', 'Perundurai', 6),
        ('priya_mdu', 'Priya', 'Dharshini', 'priya@gmail.com', 'A-', 'Madurai', 'Anna Nagar', 2),
        ('ramesh_salem', 'Ramesh', 'Kannan', 'ramesh@gmail.com', 'O+', 'Salem', 'Hasthampatti', 9),
        ('deepa_try', 'Deepa', 'Lakshmi', 'deepa@gmail.com', 'AB-', 'Tiruchirappalli', 'Thillai Nagar', 4),
    ]

    for username, f_name, l_name, email, bg, dist_name, city_name, donations_cnt in donors_data:
        u, _ = User.objects.get_or_create(
            username=username,
            defaults={'email': email, 'first_name': f_name, 'last_name': l_name, 'role': User.Role.DONOR, 'phone_number': '+91 98765 43210'}
        )
        u.set_password('donor123')
        u.save()

        dist = district_objs.get(dist_name)
        city = city_objs.get(f"{dist_name}_{city_name}")

        dp, _ = DonorProfile.objects.get_or_create(
            user=u,
            defaults={
                'blood_group': bg,
                'district': dist,
                'city': city,
                'area': city_name,
                'availability_status': DonorProfile.Availability.AVAILABLE,
                'total_donations': donations_cnt,
                'last_donation_date': date.today() - timedelta(days=60),
                'bio': f"Active blood donor in {dist_name}. Happy to help in emergencies!"
            }
        )

    # 3. Hospitals & Blood Banks
    hospital_user, _ = User.objects.get_or_create(
        username='salem_gh',
        defaults={'email': 'contact@salemgh.tn.gov.in', 'first_name': 'Salem', 'last_name': 'GH', 'role': User.Role.HOSPITAL}
    )
    hospital_user.set_password('hosp123')
    hospital_user.save()

    salem_gh, _ = HospitalProfile.objects.get_or_create(
        user=hospital_user,
        defaults={
            'name': 'Salem Government Medical College & Hospital',
            'license_number': 'TN-HOSP-2024-889',
            'address': 'Cherry Road, Hasthampatti, Salem, Tamil Nadu 636007',
            'district': district_objs['Salem'],
            'city': city_objs.get('Salem_Hasthampatti'),
            'phone': '+91 427 241 6231',
            'emergency_helpline': '108 / +91 427 241 6200',
            'verification_status': VerificationStatus.VERIFIED
        }
    )

    cbe_hosp_user, _ = User.objects.get_or_create(
        username='kmch_cbe',
        defaults={'email': 'bloodbank@kmch.ac.in', 'first_name': 'KMCH', 'last_name': 'Hospital', 'role': User.Role.HOSPITAL}
    )
    cbe_hosp_user.set_password('hosp123')
    cbe_hosp_user.save()

    kmch, _ = HospitalProfile.objects.get_or_create(
        user=cbe_hosp_user,
        defaults={
            'name': 'Kovai Medical Center & Hospital (KMCH)',
            'license_number': 'TN-HOSP-2023-412',
            'address': 'Avinashi Road, Peelamedu, Coimbatore, Tamil Nadu 641014',
            'district': district_objs['Coimbatore'],
            'city': city_objs.get('Coimbatore_Peelamedu'),
            'phone': '+91 422 432 3800',
            'emergency_helpline': '+91 422 262 7777',
            'verification_status': VerificationStatus.VERIFIED
        }
    )

    bloodbank_user, _ = User.objects.get_or_create(
        username='rotary_salem_bb',
        defaults={'email': 'info@rotarybloodbanksalem.org', 'first_name': 'Rotary', 'last_name': 'Blood Bank', 'role': User.Role.BLOOD_BANK}
    )
    bloodbank_user.set_password('bb123')
    bloodbank_user.save()

    rotary_bb, _ = BloodBankProfile.objects.get_or_create(
        user=bloodbank_user,
        defaults={
            'name': 'Rotary Central Blood Bank Salem',
            'license_number': 'TN-BB-2022-105',
            'address': 'Fairlands Main Road, Salem, Tamil Nadu 636016',
            'district': district_objs['Salem'],
            'city': city_objs.get('Salem_Fairlands'),
            'phone': '+91 427 244 5500',
            'emergency_helpline': '+91 94432 11000',
            'verification_status': VerificationStatus.VERIFIED
        }
    )

    # 4. Inventory
    inventory_items = [
        (salem_gh, None, 'O+', 14, 'AVAILABLE'),
        (salem_gh, None, 'A+', 8, 'AVAILABLE'),
        (salem_gh, None, 'B+', 10, 'AVAILABLE'),
        (salem_gh, None, 'O-', 2, 'CRITICAL'),
        (salem_gh, None, 'AB-', 0, 'OUT_OF_STOCK'),

        (kmch, None, 'O+', 22, 'AVAILABLE'),
        (kmch, None, 'A+', 15, 'AVAILABLE'),
        (kmch, None, 'AB+', 6, 'AVAILABLE'),
        (kmch, None, 'B-', 3, 'CRITICAL'),

        (None, rotary_bb, 'O+', 35, 'AVAILABLE'),
        (None, rotary_bb, 'A+', 18, 'AVAILABLE'),
        (None, rotary_bb, 'B+', 20, 'AVAILABLE'),
        (None, rotary_bb, 'O-', 5, 'AVAILABLE'),
        (None, rotary_bb, 'A-', 4, 'AVAILABLE'),
        (None, rotary_bb, 'AB-', 1, 'CRITICAL'),
    ]

    for hosp, bb, bg, units, st in inventory_items:
        if hosp:
            BloodInventory.objects.update_or_create(hospital=hosp, blood_group=bg, defaults={'units_available': units, 'status': st})
        elif bb:
            BloodInventory.objects.update_or_create(blood_bank=bb, blood_group=bg, defaults={'units_available': units, 'status': st})

    # 5. Seeker & Blood Requests
    seeker_user, _ = User.objects.get_or_create(
        username='murugan_salem',
        defaults={'email': 'murugan@gmail.com', 'first_name': 'Murugan', 'last_name': 'V', 'role': User.Role.SEEKER, 'phone_number': '+91 91234 56789'}
    )
    seeker_user.set_password('seeker123')
    seeker_user.save()

    # Emergency Request in Salem
    emergency_req, _ = BloodRequest.objects.get_or_create(
        patient_name='M. Saravanan (Surgery Emergency)',
        blood_group='O+',
        hospital_name='Salem Government Medical College & Hospital',
        district=district_objs['Salem'],
        city=city_objs.get('Salem_Hasthampatti'),
        urgency=BloodRequest.Urgency.EMERGENCY,
        defaults={
            'requester': seeker_user,
            'units_required': 3,
            'required_date': date.today(),
            'status': BloodRequest.Status.SEARCHING,
            'contact_phone': '+91 91234 56789',
            'notes': 'Urgent cardiac surgery blood requirement. Donors in Salem requested to respond immediately.'
        }
    )

    # Urgent Request in Coimbatore
    urgent_req, _ = BloodRequest.objects.get_or_create(
        patient_name='R. Meenakshi',
        blood_group='A+',
        hospital_name='Kovai Medical Center & Hospital (KMCH)',
        district=district_objs['Coimbatore'],
        city=city_objs.get('Coimbatore_Peelamedu'),
        urgency=BloodRequest.Urgency.URGENT,
        defaults={
            'requester': seeker_user,
            'units_required': 2,
            'required_date': date.today() + timedelta(days=1),
            'status': BloodRequest.Status.DONOR_CONTACTED,
            'contact_phone': '+91 91234 56789',
            'notes': 'Scheduled platelet & blood transfusion requirement.'
        }
    )

    # Normal Request in Chennai
    normal_req, _ = BloodRequest.objects.get_or_create(
        patient_name='S. Vignesh',
        blood_group='B+',
        hospital_name='Apollo Hospitals, Greams Road',
        district=district_objs['Chennai'],
        city=city_objs.get('Chennai_Anna Nagar'),
        urgency=BloodRequest.Urgency.NORMAL,
        defaults={
            'requester': seeker_user,
            'units_required': 1,
            'required_date': date.today() + timedelta(days=3),
            'status': BloodRequest.Status.SEARCHING,
            'contact_phone': '+91 91234 56789',
            'notes': 'Elective surgery requirement.'
        }
    )

    print("[+] Seed process completed successfully! FindBlood database is ready.")

if __name__ == '__main__':
    seed_database()
