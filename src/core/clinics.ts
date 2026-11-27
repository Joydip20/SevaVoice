import type { Clinic } from '../types.ts';

export function getInitialClinics(): Clinic[] {
  return [
    {
      id: 'shanti-nagar-phc',
      facilityType: 'Primary Health Centre (PHC)',
      category: 'free_phc',
      name: 'Shanti Nagar Community Health Centre',
      distanceKm: 1.2,
      address: 'Anandapur Road',
      feeLabel: 'Free Care',
      isFree: true,
      doctorName: 'Dr. Ananya Roy',
      doctorQualification: 'MBBS, Gen Physician',
      specialtyTags: ['fever', 'general opd', 'maternal', 'child care', 'vaccination'],
      slots: ['10:30 AM', '02:00 PM'],
      bookedSlots: [],
    },
    {
      id: 'vivekananda-rural-hospital',
      facilityType: 'Sub-Divisional Hospital',
      category: 'specialist',
      name: 'Vivekananda Rural Care Hospital',
      distanceKm: 3.5,
      address: 'Bus Stand Road',
      feeLabel: '₹50 OPD',
      isFree: false,
      doctorName: 'Dr. Rajesh Mukherjee',
      doctorQualification: 'Fever & Chest Specialist',
      specialtyTags: ['fever', 'cough', 'chest', 'respiratory', 'emergency'],
      slots: ['11:15 AM', '04:30 PM'],
      bookedSlots: [],
    },
    {
      id: 'ma-sarada-trust-clinic',
      facilityType: 'Charitable Trust Clinic',
      category: 'free_phc',
      name: 'Ma Sarada Jan Aushadhi & Trust Clinic',
      distanceKm: 0.9,
      address: 'Station Bazaar Lane',
      feeLabel: '₹20 Token',
      isFree: false,
      doctorName: 'Dr. Debashis Sen',
      doctorQualification: 'MBBS, Family Medicine',
      specialtyTags: ['general opd', 'diabetes', 'blood pressure', 'elderly care'],
      slots: ['09:45 AM', '05:15 PM'],
      bookedSlots: [],
    },
  ];
}

