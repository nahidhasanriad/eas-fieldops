export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';
export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';
export type IncidentCategory = 'safety' | 'equipment' | 'environment' | 'security' | 'other';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string; // ISO date string
  status: TaskStatus;
  location: string;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
}

export interface IncidentReport {
  id: string;
  title: string;
  description: string;
  severity: IncidentSeverity;
  category: IncidentCategory;
  location: string;
  reportedBy: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  region: string;
  employeeId: string;
}

export type TaskStatusFilter = 'all' | TaskStatus;
