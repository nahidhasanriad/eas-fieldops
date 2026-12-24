import type { IncidentReport, Task, UserProfile } from '@/types';

const now = new Date();
const iso = (d: Date) => d.toISOString();
const daysFromNow = (n: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() + n);
  d.setHours(9, 0, 0, 0);
  return iso(d);
};

export const seedProfile: UserProfile = {
  id: 'usr_001',
  name: 'Alex Morgan',
  role: 'Field Operations Lead',
  email: 'alex.morgan@fieldops.example',
  phone: '+1 (555) 014-2234',
  region: 'Pacific Northwest',
  employeeId: 'FO-2048',
};

export const seedTasks: Task[] = [
  {
    id: 'tsk_001',
    title: 'Inspect Site A perimeter',
    description:
      'Complete the scheduled perimeter inspection for Site A. Verify fencing integrity, access points, and signage. Document any anomalies.',
    priority: 'high',
    dueDate: daysFromNow(0),
    status: 'in_progress',
    location: 'Site A — North Gate',
    assignedTo: seedProfile.name,
    createdAt: daysFromNow(-3),
    updatedAt: iso(now),
  },
  {
    id: 'tsk_002',
    title: 'Calibrate pressure sensors',
    description:
      'Run calibration routine on pressure sensors P-14 through P-18 and record baseline readings in the maintenance log.',
    priority: 'medium',
    dueDate: daysFromNow(1),
    status: 'pending',
    location: 'Plant 2 — Unit B',
    assignedTo: seedProfile.name,
    createdAt: daysFromNow(-2),
    updatedAt: daysFromNow(-2),
  },
  {
    id: 'tsk_003',
    title: 'Replace worn safety signage',
    description:
      'Replace faded safety signage in warehouse loading zones. Confirm visibility from 20m and update the asset register.',
    priority: 'low',
    dueDate: daysFromNow(3),
    status: 'pending',
    location: 'Warehouse 4',
    assignedTo: seedProfile.name,
    createdAt: daysFromNow(-1),
    updatedAt: daysFromNow(-1),
  },
  {
    id: 'tsk_004',
    title: 'Verify emergency kit inventory',
    description:
      'Audit emergency response kits at Sites A and C. Restock missing items and flag expired supplies for replacement.',
    priority: 'high',
    dueDate: daysFromNow(-1),
    status: 'completed',
    location: 'Sites A & C',
    assignedTo: seedProfile.name,
    createdAt: daysFromNow(-5),
    updatedAt: daysFromNow(-1),
  },
  {
    id: 'tsk_005',
    title: 'Review overnight incident log',
    description:
      'Review overnight incident reports, confirm follow-up actions are assigned, and close resolved items.',
    priority: 'medium',
    dueDate: daysFromNow(0),
    status: 'completed',
    location: 'Operations Center',
    assignedTo: seedProfile.name,
    createdAt: daysFromNow(-2),
    updatedAt: daysFromNow(0),
  },
  {
    id: 'tsk_006',
    title: 'Test backup generator',
    description:
      'Perform monthly load test on the backup generator. Record runtime, voltage stability, and fuel level.',
    priority: 'high',
    dueDate: daysFromNow(2),
    status: 'pending',
    location: 'Plant 2 — Power House',
    assignedTo: seedProfile.name,
    createdAt: daysFromNow(-1),
    updatedAt: daysFromNow(-1),
  },
];

export const seedReports: IncidentReport[] = [
  {
    id: 'inc_001',
    title: 'Minor oil spill near pump station',
    description:
      'Small oil spill observed near pump station 3. Area cordoned off and absorbent pads applied. Maintenance notified for valve inspection.',
    severity: 'medium',
    category: 'environment',
    location: 'Plant 2 — Pump Station 3',
    reportedBy: seedProfile.name,
    createdAt: daysFromNow(-2),
  },
  {
    id: 'inc_002',
    title: 'Damaged guard rail on loading dock',
    description:
      'Guard rail section on the east loading dock bent after vehicle contact. No injuries. Temporary barrier placed pending repair.',
    severity: 'high',
    category: 'safety',
    location: 'Warehouse 4 — East Dock',
    reportedBy: seedProfile.name,
    createdAt: daysFromNow(-5),
  },
];
