import os
import sys
import random
import django  # type: ignore

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'findblood.settings')
django.setup()

from django.contrib.auth import get_user_model  # type: ignore
from locations.models import Country, State, District, City
from donors.models import DonorProfile, BloodGroup, DonationRecord
from requests.models import BloodRequest, RequestResponse  # type: ignore
from hospitals.models import HospitalProfile, BloodBankProfile, BloodInventory, VerificationStatus
from notifications.models import Notification

User = get_user_model()

def seed_database():
    print("[+] Seeding Real Hospital & District Data for Tamil Nadu (Zero Fake Donors)...")

    # Clear fake/demo donors, requests, and notifications
    print("[+] Resetting donor and request tables (No fake donors)...")
    DonorProfile.objects.all().delete()  # type: ignore
    BloodRequest.objects.all().delete()  # type: ignore
    RequestResponse.objects.all().delete()  # type: ignore
    Notification.objects.all().delete()  # type: ignore
    # Delete non-staff/non-hospital donor users
    User.objects.filter(role=User.Role.DONOR).delete()  # type: ignore
    User.objects.filter(role=User.Role.SEEKER).delete()  # type: ignore

    # 1. Country & State
    india, _ = Country.objects.get_or_create(name='India', defaults={'code': 'IN'})  # type: ignore
    tn, _ = State.objects.get_or_create(country=india, name='Tamil Nadu', defaults={'code': 'TN'})  # type: ignore

    # 2. All 38 Districts of Tamil Nadu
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
        d_obj, _ = District.objects.get_or_create(state=tn, name=d_name)  # type: ignore
        district_objs[d_name] = d_obj

    # 3. Comprehensive Cities & Towns across ALL 38 Districts
    detailed_cities = [
        # Chennai
        ('Chennai', 'Adyar', '600020'), ('Chennai', 'Anna Nagar', '600040'), ('Chennai', 'T. Nagar', '600017'),
        ('Chennai', 'Velachery', '600042'), ('Chennai', 'Guindy', '600032'), ('Chennai', 'Mylapore', '600004'),
        ('Chennai', 'Egmore', '600008'), ('Chennai', 'Chromepet', '600044'), ('Chennai', 'Tambaram', '600045'),
        ('Chennai', 'Kilpauk', '600010'), ('Chennai', 'Porur', '600116'), ('Chennai', 'Royapettah', '600014'),

        # Coimbatore
        ('Coimbatore', 'Peelamedu', '641004'), ('Coimbatore', 'RS Puram', '641002'), ('Coimbatore', 'Gandhipuram', '641012'),
        ('Coimbatore', 'Singanallur', '641005'), ('Coimbatore', 'Saravanampatti', '641035'), ('Coimbatore', 'Thudiyalur', '641034'),

        # Madurai
        ('Madurai', 'Goripalayam', '625002'), ('Madurai', 'KK Nagar', '625020'), ('Madurai', 'Anna Nagar', '625020'),
        ('Madurai', 'Tallakulam', '625002'), ('Madurai', 'Simmakkal', '625001'), ('Madurai', 'Mattuthavani', '625007'),

        # Tiruchirappalli (Trichy)
        ('Tiruchirappalli', 'Cantonment', '620001'), ('Tiruchirappalli', 'Thillai Nagar', '620018'), ('Tiruchirappalli', 'Srirangam', '620006'),
        ('Tiruchirappalli', 'KK Nagar', '620021'), ('Tiruchirappalli', 'Woraiyur', '620003'),

        # Salem
        ('Salem', 'Hasthampatti', '636007'), ('Salem', 'Fairlands', '636016'), ('Salem', 'Suramangalam', '636005'),
        ('Salem', 'Ammapet', '636003'), ('Salem', 'Mettur', '636401'), ('Salem', 'Attur', '636102'),

        # Erode
        ('Erode', 'Surampatti', '638009'), ('Erode', 'Perundurai', '638052'), ('Erode', 'Bhavani', '638301'),
        ('Erode', 'Gobichettipalayam', '638452'), ('Erode', 'Sathyamangalam', '638401'),

        # Tiruppur
        ('Tiruppur', 'Avinashi Road', '641602'), ('Tiruppur', 'Kangeyam Road', '641604'), ('Tiruppur', 'Palladam', '641664'),
        ('Tiruppur', 'Dharapuram', '638656'), ('Tiruppur', 'Udumalpet', '642126'),

        # Tirunelveli & Tenkasi
        ('Tirunelveli', 'Palayamkottai', '627002'), ('Tirunelveli', 'Junction', '627001'), ('Tirunelveli', 'Vannarpettai', '627003'),
        ('Tenkasi', 'Tenkasi Town', '627811'), ('Tenkasi', 'Sankarankovil', '627756'),

        # Vellore, Ranipet, Tirupattur
        ('Vellore', 'Officer Line', '632001'), ('Vellore', 'Katpadi', '632007'), ('Vellore', 'Sathuvachari', '632009'),
        ('Ranipet', 'Walajapet', '632513'), ('Ranipet', 'Ranipet Town', '632401'),
        ('Tirupattur', 'Tirupattur Town', '635601'), ('Tirupattur', 'Ambur', '635802'), ('Tirupattur', 'Vaniyambadi', '635751'),

        # Thanjavur, Tiruvarur, Nagapattinam, Mayiladuthurai
        ('Thanjavur', 'Medical College Road', '613004'), ('Thanjavur', 'Old Bus Stand', '613001'), ('Thanjavur', 'Kumbakonam', '612001'),
        ('Tiruvarur', 'Master Plan Complex', '610001'), ('Tiruvarur', 'Mannargudi', '614001'),
        ('Nagapattinam', 'Nagapattinam Town', '611001'), ('Mayiladuthurai', 'Mayiladuthurai Town', '609001'), ('Mayiladuthurai', 'Sirkazhi', '609110'),

        # Kanchipuram, Chengalpattu, Tiruvallur
        ('Kanchipuram', 'Railway Road', '631501'), ('Kanchipuram', 'Sriperumbudur', '602105'),
        ('Chengalpattu', 'GST Road', '603001'), ('Chengalpattu', 'Kattankulathur', '603203'), ('Chengalpattu', 'Maraimalai Nagar', '603209'),
        ('Tiruvallur', 'Collectorate Campus', '602001'), ('Tiruvallur', 'Avadi', '600054'), ('Tiruvallur', 'Ponneri', '601204'),

        # Dindigul, Theni
        ('Dindigul', 'Palani Road', '624001'), ('Dindigul', 'Oddanchatram', '624619'), ('Dindigul', 'Palani Town', '624601'),
        ('Theni', 'Kanavilku', '625531'), ('Theni', 'Theni Town', '625531'), ('Theni', 'Periyakulam', '625601'),

        # Cuddalore, Villupuram, Kallakurichi
        ('Cuddalore', 'Manjakuppam', '607001'), ('Cuddalore', 'Chidambaram', '608001'), ('Cuddalore', 'Neyveli', '607801'),
        ('Villupuram', 'Mundiyampakkam', '605602'), ('Villupuram', 'Villupuram Town', '605602'), ('Villupuram', 'Tindivanam', '604001'),
        ('Kallakurichi', 'Siruvangur', '606202'), ('Kallakurichi', 'Ulundurpet', '606107'),

        # Namakkal, Karur, Perambalur, Ariyalur
        ('Namakkal', 'Collectorate Road', '637003'), ('Namakkal', 'Tiruchengode', '637211'), ('Namakkal', 'Rasipuram', '637408'),
        ('Karur', 'Gandhigramam', '639004'), ('Karur', 'Karur Town', '639001'),
        ('Perambalur', 'Perambalur Town', '621212'), ('Ariyalur', 'Ariyalur Town', '621704'), ('Ariyalur', 'Jayankondam', '621802'),

        # Krishnagiri, Dharmapuri
        ('Krishnagiri', 'Hosur Town', '635109'), ('Krishnagiri', 'Krishnagiri Town', '635001'),
        ('Dharmapuri', 'Pennagaram Road', '636701'), ('Dharmapuri', 'Harur', '636903'),

        # Nilgiris
        ('Nilgiris', 'Ooty Charing Cross', '643001'), ('Nilgiris', 'Coonoor', '643101'), ('Nilgiris', 'Gudalur', '643212'),

        # Pudukkottai, Ramanathapuram, Sivaganga
        ('Pudukkottai', 'Pudukkottai Town', '622001'), ('Ramanathapuram', 'Kenikarai', '623501'), ('Ramanathapuram', 'Paramakudi', '623707'),
        ('Sivaganga', 'Melavaniyangudi', '630562'), ('Sivaganga', 'Karaikudi', '630001'),

        # Thoothukudi, Kanyakumari, Virudhunagar
        ('Thoothukudi', '3rd Mile', '628008'), ('Thoothukudi', 'Kovilpatti', '628501'),
        ('Kanyakumari', 'Asaripallam', '629001'), ('Kanyakumari', 'Nagercoil Vadasery', '629001'), ('Kanyakumari', 'Marthandam', '629165'),
        ('Virudhunagar', 'Sivakasi', '626123'), ('Virudhunagar', 'Rajapalayam', '626117'), ('Virudhunagar', 'Virudhunagar Town', '626001'),
    ]

    city_objs = {}
    for dist_name, c_name, pcode in detailed_cities:
        if dist_name in district_objs:
            c_obj, _ = City.objects.get_or_create(  # type: ignore
                district=district_objs[dist_name],
                name=c_name,
                defaults={'area_name': c_name, 'pincode': pcode}
            )
            city_objs[f"{dist_name}_{c_name}"] = c_obj

    # 4. Admin User
    admin_user, _ = User.objects.get_or_create(  # type: ignore
        username='admin',
        defaults={
            'email': 'admin@findblood.tn.gov.in',
            'first_name': 'Tamil Nadu',
            'last_name': 'Health Admin',
            'role': User.Role.ADMIN,
            'is_staff': True,
            'is_superuser': True,
            'phone_number': '+91 44 2829 0000'
        }
    )
    admin_user.set_password('admin123')
    admin_user.save()

    # 5. REAL HOSPITALS IN ALL 38 DISTRICTS OF TAMIL NADU
    hospitals_all_districts = [
        # Chennai
        ('rgggh_chn', 'Rajiv Gandhi Government General Hospital (RGGGH)', 'TN-HOSP-CHN-001', 'EVR Periyar Salai, Park Town, Chennai', 'Chennai', 'Egmore', '+91 44 2530 5000', '108 / +91 44 2530 5100'),
        ('stanley_chn', 'Government Stanley Medical College Hospital', 'TN-HOSP-CHN-002', 'Old Jail Road, Royapuram, Chennai', 'Chennai', 'Royapettah', '+91 44 2528 1351', '+91 44 2528 0900'),
        ('kilpauk_chn', 'Government Kilpauk Medical College Hospital', 'TN-HOSP-CHN-003', '822 Poonamallee High Road, Kilpauk, Chennai', 'Chennai', 'Kilpauk', '+91 44 2836 4951', '+91 44 2836 4900'),
        ('apollo_chn', 'Apollo Hospitals Greams Road', 'TN-HOSP-CHN-004', '21 Greams Lane, Thousand Lights, Chennai', 'Chennai', 'T. Nagar', '+91 44 2829 0200', '+91 44 2829 3333'),
        ('fortis_chn', 'Fortis Malar Hospital Adyar', 'TN-HOSP-CHN-005', '52 First Main Road, Gandhi Nagar, Adyar, Chennai', 'Chennai', 'Adyar', '+91 44 4289 2222', '+91 44 4289 2100'),
        ('miot_chn', 'MIOT International Hospital', 'TN-HOSP-CHN-006', '461 Mount Poonamallee Road, Manapakkam, Chennai', 'Chennai', 'Porur', '+91 44 4200 2288', '+91 44 2249 2288'),

        # Coimbatore
        ('cmch_cbe', 'Coimbatore Government Medical College Hospital (CMCH)', 'TN-HOSP-CBE-001', 'Trichy Road, Coimbatore', 'Coimbatore', 'Gandhipuram', '+91 422 230 1393', '+91 422 230 0108'),
        ('kmch_cbe', 'Kovai Medical Center & Hospital (KMCH)', 'TN-HOSP-CBE-002', '99 Avinashi Road, Peelamedu, Coimbatore', 'Coimbatore', 'Peelamedu', '+91 422 432 3800', '+91 422 262 7777'),
        ('psg_cbe', 'PSG Hospitals Peelamedu', 'TN-HOSP-CBE-003', 'Avinashi Road, Peelamedu, Coimbatore', 'Coimbatore', 'Peelamedu', '+91 422 257 0170', '+91 422 434 5353'),
        ('ramakrishna_cbe', 'Sri Ramakrishna Hospital', 'TN-HOSP-CBE-004', '395 Sarojini Naidu Road, Sidhapudur, Coimbatore', 'Coimbatore', 'RS Puram', '+91 422 450 0000', '+91 422 224 5100'),

        # Madurai
        ('grh_mdu', 'Government Rajaji Hospital (GRH Madurai)', 'TN-HOSP-MDU-001', 'Panagal Road, Goripalayam, Madurai', 'Madurai', 'Goripalayam', '+91 452 253 2535', '+91 452 253 0108'),
        ('meenakshi_mdu', 'Meenakshi Mission Hospital & Research Centre', 'TN-HOSP-MDU-002', 'Lake Area, Melur Road, Madurai', 'Madurai', 'KK Nagar', '+91 452 258 8741', '+91 452 426 3000'),
        ('apollo_mdu', 'Apollo Speciality Hospital Madurai', 'TN-HOSP-MDU-003', 'Lake View Road, KK Nagar, Madurai', 'Madurai', 'Anna Nagar', '+91 452 258 0892', '+91 452 258 0000'),

        # Tiruchirappalli (Trichy)
        ('mgmgh_try', 'Mahatma Gandhi Memorial Government Hospital (MGMGH)', 'TN-HOSP-TRY-001', 'Collector Office Road, Cantonment, Tiruchirappalli', 'Tiruchirappalli', 'Cantonment', '+91 431 241 2521', '+91 431 241 0108'),
        ('kauvery_try', 'Kauvery Hospital Trichy', 'TN-HOSP-TRY-002', 'No 1 Royal Road, Cantonment, Tiruchirappalli', 'Tiruchirappalli', 'Thillai Nagar', '+91 431 407 7777', '+91 431 400 0000'),

        # Salem
        ('salem_gh', 'Salem Government Medical College & Hospital', 'TN-HOSP-SLM-001', 'Cherry Road, Hasthampatti, Salem', 'Salem', 'Hasthampatti', '+91 427 241 6231', '108 / +91 427 241 6200'),
        ('manipal_slm', 'Manipal Hospital Salem', 'TN-HOSP-SLM-002', 'Dalmia Board, Bangalore Highway, Salem', 'Salem', 'Fairlands', '+91 427 234 6600', '+91 427 234 5000'),
        ('shanmuga_slm', 'Shanmuga Hospital Salem', 'TN-HOSP-SLM-003', '24 Sarada College Road, Hasthampatti, Salem', 'Salem', 'Hasthampatti', '+91 427 270 0000', '+91 427 231 4400'),

        # Erode
        ('erode_gh', 'Erode Government Headquarters Hospital', 'TN-HOSP-ERD-001', 'EVN Road, Erode', 'Erode', 'Surampatti', '+91 424 225 8352', '+91 424 225 0108'),
        ('lotus_erd', 'Lotus Hospital Erode', 'TN-HOSP-ERD-002', 'Poondurai Road, Erode', 'Erode', 'Surampatti', '+91 424 228 2828', '+91 424 228 2000'),

        # Tiruppur
        ('tiruppur_gh', 'Tiruppur District Headquarters Hospital', 'TN-HOSP-TPR-001', 'College Road, Tiruppur', 'Tiruppur', 'Avinashi Road', '+91 421 224 2125', '+91 421 224 0108'),
        ('revathi_tpr', 'Revathi Medical Center Tiruppur', 'TN-HOSP-TPR-002', 'Dharapuram Road, Tiruppur', 'Tiruppur', 'Kangeyam Road', '+91 421 242 1111', '+91 421 242 0000'),

        # Tirunelveli & Tenkasi
        ('tvmch_tvl', 'Tirunelveli Medical College Hospital (TVMCH)', 'TN-HOSP-TVL-001', 'High Ground, Palayamkottai, Tirunelveli', 'Tirunelveli', 'Palayamkottai', '+91 462 257 2733', '+91 462 257 0108'),
        ('shifa_tvl', 'Shifa Hospital Tirunelveli', 'TN-HOSP-TVL-002', '41-K Bypass Road, Tirunelveli', 'Tirunelveli', 'Vannarpettai', '+91 462 250 1000', '+91 462 250 0999'),
        ('tenkasi_gh', 'Government District Headquarters Hospital Tenkasi', 'TN-HOSP-TKS-001', 'Tenkasi Main Road, Tenkasi', 'Tenkasi', 'Tenkasi Town', '+91 4633 222 245', '+91 4633 222 108'),

        # Vellore, Ranipet, Tirupattur
        ('cmc_vellore', 'Christian Medical College & Hospital (CMC Vellore)', 'TN-HOSP-VEL-001', 'Ida Scudder Road, Vellore', 'Vellore', 'Officer Line', '+91 416 228 1000', '+91 416 228 2010'),
        ('gvmch_vellore', 'Government Vellore Medical College Hospital', 'TN-HOSP-VEL-002', 'Adukkamparai, Vellore', 'Vellore', 'Katpadi', '+91 416 226 0900', '+91 416 226 0108'),
        ('walaja_ranipet', 'Government Headquarters Hospital Walajapet', 'TN-HOSP-RPT-001', 'Walajapet, Ranipet District', 'Ranipet', 'Walajapet', '+91 4172 232 400', '+91 4172 232 108'),
        ('tirupattur_gh', 'Government Headquarters Hospital Tirupattur', 'TN-HOSP-TPT-001', 'Tirupattur Main Road, Tirupattur', 'Tirupattur', 'Tirupattur Town', '+91 4179 220 300', '+91 4179 220 108'),

        # Thanjavur, Tiruvarur, Nagapattinam, Mayiladuthurai
        ('tmch_thanjavur', 'Thanjavur Medical College Hospital', 'TN-HOSP-TNJ-001', 'Medical College Road, Thanjavur', 'Thanjavur', 'Medical College Road', '+91 4362 240 024', '+91 4362 240 108'),
        ('tiruvarur_gmch', 'Government Tiruvarur Medical College Hospital', 'TN-HOSP-TVR-001', 'Master Plan Complex, Tiruvarur', 'Tiruvarur', 'Master Plan Complex', '+91 4366 220 000', '+91 4366 220 108'),
        ('nagapattinam_gh', 'Government Head Quarters Hospital Nagapattinam', 'TN-HOSP-NGP-001', 'Public Office Road, Nagapattinam', 'Nagapattinam', 'Nagapattinam Town', '+91 4365 222 300', '+91 4365 222 108'),
        ('mayiladuthurai_gh', 'Government District Headquarters Hospital Mayiladuthurai', 'TN-HOSP-MYD-001', 'Hospital Road, Mayiladuthurai', 'Mayiladuthurai', 'Mayiladuthurai Town', '+91 4364 222 400', '+91 4364 222 108'),

        # Kanchipuram, Chengalpattu, Tiruvallur
        ('kanchipuram_gh', 'Government Headquarters Hospital Kanchipuram', 'TN-HOSP-KCP-001', 'Railway Road, Kanchipuram', 'Kanchipuram', 'Railway Road', '+91 44 2722 2300', '+91 44 2722 2108'),
        ('chengalpattu_gmch', 'Chengalpattu Government Medical College Hospital', 'TN-HOSP-CGL-001', 'GST Road, Chengalpattu', 'Chengalpattu', 'GST Road', '+91 44 2742 6568', '+91 44 2742 6108'),
        ('srm_hospital', 'SRM General Hospital & Research Centre', 'TN-HOSP-CGL-002', 'SRM Nagar, Kattankulathur, Chengalpattu', 'Chengalpattu', 'Kattankulathur', '+91 44 4743 2000', '+91 44 2745 2270'),
        ('tiruvallur_gmch', 'Government Tiruvallur Medical College Hospital', 'TN-HOSP-TLR-001', 'Collectorate Campus, Tiruvallur', 'Tiruvallur', 'Collectorate Campus', '+91 44 2766 0300', '+91 44 2766 0108'),

        # Dindigul, Theni
        ('dindigul_gh', 'Dindigul Government Headquarters Hospital', 'TN-HOSP-DGL-001', 'Palani Road, Dindigul', 'Dindigul', 'Palani Road', '+91 451 242 3300', '+91 451 242 0108'),
        ('theni_gmch', 'Government Theni Medical College Hospital', 'TN-HOSP-TNI-001', 'Kanavilku, Theni', 'Theni', 'Kanavilku', '+91 4546 244 500', '+91 4546 244 108'),

        # Cuddalore, Villupuram, Kallakurichi
        ('cuddalore_gh', 'Government Headquarters Hospital Cuddalore', 'TN-HOSP-CDL-001', 'Manjakuppam, Cuddalore', 'Cuddalore', 'Manjakuppam', '+91 4142 230 400', '+91 4142 230 108'),
        ('villupuram_gmch', 'Government Villupuram Medical College Hospital', 'TN-HOSP-VPM-001', 'Mundiyampakkam, Villupuram', 'Villupuram', 'Mundiyampakkam', '+91 4146 232 500', '+91 4146 232 108'),
        ('kallakurichi_gmch', 'Government Kallakurichi Medical College Hospital', 'TN-HOSP-KKI-001', 'Siruvangur, Kallakurichi', 'Kallakurichi', 'Siruvangur', '+91 4151 222 600', '+91 4151 222 108'),

        # Namakkal, Karur, Perambalur, Ariyalur
        ('namakkal_gh', 'Government District Headquarters Hospital Namakkal', 'TN-HOSP-NMK-001', 'Collectorate Road, Namakkal', 'Namakkal', 'Collectorate Road', '+91 4286 220 500', '+91 4286 220 108'),
        ('karur_gmch', 'Government Karur Medical College Hospital', 'TN-HOSP-KRR-001', 'Gandhigramam, Karur', 'Karur', 'Gandhigramam', '+91 4324 225 600', '+91 4324 225 108'),
        ('perambalur_gh', 'Government Headquarters Hospital Perambalur', 'TN-HOSP-PBL-001', 'Hospital Road, Perambalur', 'Perambalur', 'Perambalur Town', '+91 4328 277 300', '+91 4328 277 108'),
        ('ariyalur_gh', 'Government Headquarters Hospital Ariyalur', 'TN-HOSP-ARL-001', 'Min Nagar, Ariyalur', 'Ariyalur', 'Ariyalur Town', '+91 4329 228 400', '+91 4329 228 108'),

        # Krishnagiri, Dharmapuri
        ('krishnagiri_gmch', 'Government Krishnagiri Medical College Hospital', 'TN-HOSP-KGI-001', 'Collectorate Complex, Krishnagiri', 'Krishnagiri', 'Krishnagiri Town', '+91 4343 230 500', '+91 4343 230 108'),
        ('kauvery_hosur', 'Kauvery Hospital Hosur', 'TN-HOSP-KGI-002', 'Shanthi Nagar, Hosur, Krishnagiri', 'Krishnagiri', 'Hosur Town', '+91 4344 222 888', '+91 4344 222 000'),
        ('dharmapuri_gmch', 'Government Dharmapuri Medical College Hospital', 'TN-HOSP-DPI-001', 'Pennagaram Road, Dharmapuri', 'Dharmapuri', 'Pennagaram Road', '+91 4342 233 400', '+91 4342 233 108'),

        # Nilgiris
        ('ooty_gh', 'Government Head Quarters Hospital Ooty', 'TN-HOSP-NIL-001', 'Hospital Road, Ooty, Nilgiris', 'Nilgiris', 'Ooty Charing Cross', '+91 423 244 2212', '+91 423 244 0108'),

        # Pudukkottai, Ramanathapuram, Sivaganga
        ('pudukkottai_gmch', 'Government Pudukkottai Medical College Hospital', 'TN-HOSP-PDK-001', 'Ranees Campus, Pudukkottai', 'Pudukkottai', 'Pudukkottai Town', '+91 4322 221 500', '+91 4322 221 108'),
        ('ramanathapuram_gmch', 'Government Ramanathapuram Medical College Hospital', 'TN-HOSP-RMD-001', 'Kenikarai, Ramanathapuram', 'Ramanathapuram', 'Kenikarai', '+91 4567 230 600', '+91 4567 230 108'),
        ('sivaganga_gmch', 'Government Sivagangai Medical College Hospital', 'TN-HOSP-SVG-001', 'Melavaniyangudi, Sivaganga', 'Sivaganga', 'Melavaniyangudi', '+91 4575 240 700', '+91 4575 240 108'),

        # Thoothukudi, Kanyakumari, Virudhunagar
        ('thoothukudi_gmch', 'Government Thoothukudi Medical College Hospital', 'TN-HOSP-TKD-001', '3rd Mile, Kamaraj Nagar, Thoothukudi', 'Thoothukudi', '3rd Mile', '+91 461 239 2400', '+91 461 239 0108'),
        ('kanyakumari_gmch', 'Kanyakumari Government Medical College Hospital', 'TN-HOSP-KKI-001', 'Asaripallam, Nagercoil, Kanyakumari', 'Kanyakumari', 'Asaripallam', '+91 4652 223 201', '+91 4652 223 108'),
        ('virudhunagar_gmch', 'Government Virudhunagar Medical College Hospital', 'TN-HOSP-VDN-001', 'Collectorate Campus, Virudhunagar', 'Virudhunagar', 'Virudhunagar Town', '+91 4562 252 800', '+91 4562 252 108'),
    ]

    hosp_objs = {}
    print(f"[+] Registering {len(hospitals_all_districts)} real hospitals across Tamil Nadu...")
    for uname, hname, lno, addr, dist_name, c_name, phone, emg in hospitals_all_districts:
        u, _ = User.objects.get_or_create(  # type: ignore
            username=uname,
            defaults={'email': f"{uname}@hospitals.tn.gov.in", 'first_name': hname[:20], 'last_name': 'Hosp', 'role': User.Role.HOSPITAL}
        )
        u.set_password('hosp123')
        u.save()

        dist = district_objs.get(dist_name)
        city = city_objs.get(f"{dist_name}_{c_name}")

        h_profile, _ = HospitalProfile.objects.update_or_create(  # type: ignore
            user=u,
            defaults={
                'name': hname,
                'license_number': lno,
                'address': addr,
                'district': dist,
                'city': city,
                'phone': phone,
                'emergency_helpline': emg,
                'verification_status': VerificationStatus.VERIFIED
            }
        )
        hosp_objs[uname] = h_profile

    # 6. REGISTERED BLOOD BANKS IN TAMIL NADU
    bloodbanks_list = [
        ('rotary_salem_bb', 'Rotary Central Blood Bank Salem', 'TN-BB-SLM-001', 'Fairlands Main Road, Salem', 'Salem', 'Fairlands', '+91 427 244 5500', '+91 94432 11000'),
        ('redcross_chn_bb', 'Indian Red Cross Society Blood Bank Chennai', 'TN-BB-CHN-001', '50 Montieth Road, Egmore, Chennai', 'Chennai', 'Egmore', '+91 44 2855 4548', '+91 44 2855 4444'),
        ('lions_chn_bb', 'Lions Blood Bank & Research Foundation Chennai', 'TN-BB-CHN-002', '130 Habibullah Road, T. Nagar, Chennai', 'Chennai', 'T. Nagar', '+91 44 2834 0990', '+91 98400 11223'),
        ('rotary_cbe_bb', 'Rotary Club of Coimbatore Blood Bank', 'TN-BB-CBE-001', 'Cowley Brown Road, RS Puram, Coimbatore', 'Coimbatore', 'RS Puram', '+91 422 254 1100', '+91 98940 99999'),
        ('grace_mdu_bb', 'Grace Kennett Blood Bank Madurai', 'TN-BB-MDU-001', '8 Kennett Road, Ellis Nagar, Madurai', 'Madurai', 'KK Nagar', '+91 452 230 0200', '+91 94430 88888'),
        ('trichy_vbd_bb', 'Trichy Voluntary Blood Donors Association Bank', 'TN-BB-TRY-001', 'Salai Road, Thillai Nagar, Tiruchirappalli', 'Tiruchirappalli', 'Thillai Nagar', '+91 431 276 5432', '+91 94431 55555'),
        ('nellai_rotary_bb', 'Nellai Rotary Central Blood Bank', 'TN-BB-TVL-001', 'High Ground Road, Palayamkottai, Tirunelveli', 'Tirunelveli', 'Palayamkottai', '+91 462 256 0000', '+91 94433 22110'),
    ]

    bb_objs = {}
    print(f"[+] Registering {len(bloodbanks_list)} official blood banks...")
    for uname, bbname, lno, addr, dist_name, c_name, phone, emg in bloodbanks_list:
        u, _ = User.objects.get_or_create(  # type: ignore
            username=uname,
            defaults={'email': f"{uname}@bloodbanks.tn.org", 'first_name': bbname[:20], 'last_name': 'BB', 'role': User.Role.BLOOD_BANK}
        )
        u.set_password('bb123')
        u.save()

        dist = district_objs.get(dist_name)
        city = city_objs.get(f"{dist_name}_{c_name}")

        bb_profile, _ = BloodBankProfile.objects.update_or_create(  # type: ignore
            user=u,
            defaults={
                'name': bbname,
                'license_number': lno,
                'address': addr,
                'district': dist,
                'city': city,
                'phone': phone,
                'emergency_helpline': emg,
                'verification_status': VerificationStatus.VERIFIED
            }
        )
        bb_objs[uname] = bb_profile

    # 7. SEED BLOOD INVENTORY FOR ALL 60+ HOSPITALS AND BLOOD BANKS
    blood_groups_all = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

    print("[+] Seeding blood inventory records for all Tamil Nadu hospital blood banks...")
    for h_name, h_prof in hosp_objs.items():
        for bg in blood_groups_all:
            if bg in ['O+', 'A+', 'B+']:
                units = random.randint(10, 40)
                st = 'AVAILABLE'
            elif bg in ['AB+', 'A-', 'B-']:
                units = random.randint(3, 10)
                st = 'AVAILABLE' if units >= 5 else 'CRITICAL'
            else:
                units = random.randint(0, 4)
                st = 'AVAILABLE' if units >= 3 else ('CRITICAL' if units > 0 else 'OUT_OF_STOCK')

            BloodInventory.objects.update_or_create(  # type: ignore
                hospital=h_prof,
                blood_group=bg,
                defaults={'units_available': units, 'status': st}
            )

    for bb_name, bb_prof in bb_objs.items():
        for bg in blood_groups_all:
            if bg in ['O+', 'A+', 'B+']:
                units = random.randint(20, 55)
                st = 'AVAILABLE'
            elif bg in ['AB+', 'A-', 'B-']:
                units = random.randint(5, 15)
                st = 'AVAILABLE'
            else:
                units = random.randint(1, 5)
                st = 'AVAILABLE' if units >= 3 else 'CRITICAL'

            BloodInventory.objects.update_or_create(  # type: ignore
                blood_bank=bb_prof,
                blood_group=bg,
                defaults={'units_available': units, 'status': st}
            )

    print(f"[+] Seeding complete! Total Hospitals & Blood Banks: {HospitalProfile.objects.count() + BloodBankProfile.objects.count()}")  # type: ignore
    print(f"[+] Total Donor Profiles: {DonorProfile.objects.count()} (Clean state - awaiting real registrations)")  # type: ignore

if __name__ == '__main__':
    seed_database()
