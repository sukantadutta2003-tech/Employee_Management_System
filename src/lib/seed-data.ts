import { Employee, SessionUser } from '@/types/crystal';

export const HARDCODED_MANAGER: SessionUser = {
  id: 'mgr-01',
  name: 'Vikram Mehta',
  role: 'manager',
  email: 'vikram.mehta@crystalgroup.in',
  title: 'Operations Manager — Cold Chain',
  department: 'Management',
  avatar_initials: 'VM',
};

export const SEED_EMPLOYEES: Employee[] = [
  { id: 'emp-01', name: 'Aarav Sharma', role_title: 'Cold Storage Supervisor', department: 'Cold Storage', email: 'aarav.sharma@crystalgroup.in', avatar_initials: 'AS' },
  { id: 'emp-02', name: 'Priya Nair', role_title: 'QA & Temp Compliance Lead', department: 'Quality & Compliance', email: 'priya.nair@crystalgroup.in', avatar_initials: 'PN' },
  { id: 'emp-03', name: 'Rohan Kulkarni', role_title: 'Reefer Fleet Coordinator', department: 'Logistics & Fleet', email: 'rohan.kulkarni@crystalgroup.in', avatar_initials: 'RK' },
  { id: 'emp-04', name: 'Sneha Verma', role_title: 'Inventory Control Specialist', department: 'Cold Storage', email: 'sneha.verma@crystalgroup.in', avatar_initials: 'SV' },
  { id: 'emp-05', name: 'Karan Patel', role_title: 'Refrigeration Technician', department: 'Facility Ops', email: 'karan.patel@crystalgroup.in', avatar_initials: 'KP' },
  { id: 'emp-06', name: 'Ananya Iyer', role_title: 'Dispatch & Route Planner', department: 'Logistics & Fleet', email: 'ananya.iyer@crystalgroup.in', avatar_initials: 'AI' },
  { id: 'emp-07', name: 'Devraj Singh', role_title: 'Night Shift Dock Lead', department: 'Cold Storage', email: 'devraj.singh@crystalgroup.in', avatar_initials: 'DS' },
  { id: 'emp-08', name: 'Meera Krishnan', role_title: 'Food Safety Auditor', department: 'Quality & Compliance', email: 'meera.krishnan@crystalgroup.in', avatar_initials: 'MK' },
  { id: 'emp-09', name: 'Arjun Malhotra', role_title: 'HVAC & Chiller Engineer', department: 'Facility Ops', email: 'arjun.malhotra@crystalgroup.in', avatar_initials: 'AM' },
  { id: 'emp-10', name: 'Nisha Gupta', role_title: 'Pharma Cold-Chain Analyst', department: 'Quality & Compliance', email: 'nisha.gupta@crystalgroup.in', avatar_initials: 'NG' },
  { id: 'emp-11', name: 'Siddharth Rao', role_title: 'Last-Mile Fleet Lead', department: 'Logistics & Fleet', email: 'siddharth.rao@crystalgroup.in', avatar_initials: 'SR' },
  { id: 'emp-12', name: 'Kavita Joshi', role_title: 'Warehouse Billing Coordinator', department: 'Cold Storage', email: 'kavita.joshi@crystalgroup.in', avatar_initials: 'KJ' },
  { id: 'emp-13', name: 'Vivek Deshmukh', role_title: 'Forklift & Bay Operator', department: 'Cold Storage', email: 'vivek.deshmukh@crystalgroup.in', avatar_initials: 'VD' },
  { id: 'emp-14', name: 'Pooja Menon', role_title: 'Client SLA Coordinator', department: 'Logistics & Fleet', email: 'pooja.menon@crystalgroup.in', avatar_initials: 'PM' },
  { id: 'emp-15', name: 'Harshvardhan Tiwari', role_title: 'Backup Generator Tech', department: 'Facility Ops', email: 'harsh.tiwari@crystalgroup.in', avatar_initials: 'HT' },
  { id: 'emp-16', name: 'Ritika Chatterjee', role_title: 'IoT Sensor Ops Analyst', department: 'Quality & Compliance', email: 'ritika.c@crystalgroup.in', avatar_initials: 'RC' },
  { id: 'emp-17', name: 'Manish Yadav', role_title: 'Loading Bay Supervisor', department: 'Cold Storage', email: 'manish.yadav@crystalgroup.in', avatar_initials: 'MY' },
  { id: 'emp-18', name: 'Divya Bansal', role_title: 'Vendor & Carrier Liaison', department: 'Logistics & Fleet', email: 'divya.bansal@crystalgroup.in', avatar_initials: 'DB' },
  { id: 'emp-19', name: 'Nikhil Kapoor', role_title: 'Preventive Maintenance Tech', department: 'Facility Ops', email: 'nikhil.kapoor@crystalgroup.in', avatar_initials: 'NK' },
  { id: 'emp-20', name: 'Tanvi Deshpande', role_title: 'Shift Operations Planner', department: 'Cold Storage', email: 'tanvi.deshpande@crystalgroup.in', avatar_initials: 'TD' },
];

export function employeeToSessionUser(emp: Employee): SessionUser {
  return {
    id: emp.id,
    name: emp.name,
    role: 'employee',
    email: emp.email,
    title: emp.role_title,
    department: emp.department,
    avatar_initials: emp.avatar_initials,
  };
}
