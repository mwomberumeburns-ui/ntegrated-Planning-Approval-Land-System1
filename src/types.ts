/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected' | 'Revision Needed';
export type PriorityLevel = 'High' | 'Medium' | 'Low';

export interface Application {
  id: string; // e.g. "APP-2024-8842"
  trackingId: string; // e.g. "#LP-2023-0041"
  fullName: string;
  idNumber: string;
  email: string;
  phone: string;
  address: string;
  projectName: string;
  projectType: string;
  submissionDate: string;
  status: ApplicationStatus;
  priority: PriorityLevel;
  landUseType: string;
  plotArea: string;
  location: string;
  summary: string;
  notes: string[];
  checkedDocs: {
    ownershipDeeds: boolean;
    environmentalImpact: boolean;
    surveyCoordinates: boolean;
  };
}

export interface LandPlot {
  id: string; // e.g. "PLOT-4421-B"
  owner: string;
  acquisitionDate: string;
  zoningType: string;
  totalArea: string;
  maxHeight: string;
  usageStatus: string;
  status: string;
  coords: {
    lat: string;
    lng: string;
    alt: string;
  };
  svgPath: string; // Simulated parcel highlight
  labelX: number;
  labelY: number;
  colorHex: string;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  target?: string;
  time: string;
  ip: string;
  type: 'success' | 'warn' | 'error' | 'system';
}

export type RoleMode = 'ADMIN' | 'PLANNER' | 'TECHNICAL_REVIEWER' | 'APPLICANT';
export type ActiveTab = 'Home' | 'Dashboard' | 'Map' | 'Applications' | 'Reports' | 'Notifications' | 'Settings' | 'Users' | 'Profile' | 'ComplianceChecks';
