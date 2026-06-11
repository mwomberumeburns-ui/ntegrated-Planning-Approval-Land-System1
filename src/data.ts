import { Application, LandPlot, AuditLog } from './types';

export const initialApplications: Application[] = [
  {
    id: 'APP-2024-8842',
    trackingId: '#LP-2023-0041',
    fullName: 'Isaac Mwomberume',
    idNumber: 'UG-1002-8842X',
    email: 'isaac.mw@im-ipals.gov.land',
    phone: '+256 701 884 200',
    address: 'Plot 15, Nile Crescent, Kampala Central Division',
    projectName: 'Horizon Estates Phase II',
    projectType: 'Residential Development',
    submissionDate: 'Oct 12, 2023',
    status: 'Pending',
    priority: 'High',
    landUseType: 'Residential - High Density',
    plotArea: '0.45 Hectares',
    location: 'North Wing Industrial Estate, Zone 4',
    summary: 'Proposed construction of a multi-story residential complex including 24 units, integrated drainage systems, and green space allocation. Compliance with municipal zoning ordinance 2024-B is highlighted in the submitted blueprints.',
    notes: [
      'Preliminary site survey reports have set back alignment conflicts toward the western easement border.',
      'Checklist survey coordinates require direct verified planner signoff.'
    ],
    checkedDocs: {
      ownershipDeeds: true,
      environmentalImpact: true,
      surveyCoordinates: false
    }
  },
  {
    id: 'APP-2024-012',
    trackingId: '#LP-2023-0038',
    fullName: 'Elena Rodriguez',
    idNumber: 'NID-9938-2234',
    email: 'elena.r@rodriguez-dev.com',
    phone: '+1 (555) 728-1192',
    address: 'Apartment 4B, 78 Park Avenue, Metropolis',
    projectName: 'Downtown Tech Corridor',
    projectType: 'Commercial Rezoning',
    submissionDate: '2 hours ago',
    status: 'Pending',
    priority: 'High',
    landUseType: 'Commercial - Mixed Use',
    plotArea: '1.20 Hectares',
    location: 'Sector 7G, Downtown Core',
    summary: 'Rezoning of commercial parcel for hosting a multi-tenant technology park. Project includes high-bandwidth fiber entries, shared structural hubs, and solar panel arrays on active rooftops.',
    notes: ['Prior municipal approvals from district level have been attached.'],
    checkedDocs: {
      ownershipDeeds: true,
      environmentalImpact: true,
      surveyCoordinates: true
    }
  },
  {
    id: 'APP-2024-009',
    trackingId: '#LP-2023-0035',
    fullName: 'Markham Properties',
    idNumber: 'REG-CMP-40993',
    email: 'permits@markhamproperties.land',
    phone: '+1 (800) MARKHAM',
    address: 'Markham Towers, Suite 1200, Financial District',
    projectName: 'Green Valley Residential',
    projectType: 'Commercial Rezoning',
    submissionDate: 'Yesterday',
    status: 'Pending',
    priority: 'Medium',
    landUseType: 'Residential - Medium Density',
    plotArea: '2.50 Hectares',
    location: 'Zoning Plot 7A, Green Valley',
    summary: 'Development layout proposing 80 single-family houses with sustainable greywater recycling loops, permeable driveways, and central community gardens.',
    notes: [],
    checkedDocs: {
      ownershipDeeds: true,
      environmentalImpact: false,
      surveyCoordinates: true
    }
  },
  {
    id: 'APP-2024-005',
    trackingId: '#LP-2023-0029',
    fullName: 'City Utility Corp',
    idNumber: 'GOV-UTC-003',
    email: 'infrastructure@cityutility.gov',
    phone: '+1 (555) 019-9111',
    address: 'Municipal Services Center, Plaza Level',
    projectName: 'Coastal Resource Plot B',
    projectType: 'Infrastructure Extension',
    submissionDate: '2 days ago',
    status: 'Pending',
    priority: 'Low',
    landUseType: 'Utility / Public Works',
    plotArea: '5.80 Hectares',
    location: 'Coastal Belt Sector 2',
    summary: 'Strategic water treatment expansion and pump-station upgrade along the coastal zone. Formulated to increase municipal throughput by 14m gallons daily.',
    notes: ['Subject to immediate environmental coastal authority review.'],
    checkedDocs: {
      ownershipDeeds: true,
      environmentalImpact: true,
      surveyCoordinates: true
    }
  },
  {
    id: 'APP-2024-015',
    trackingId: '#LP-2023-0022',
    fullName: 'Sarah Jennings',
    idNumber: 'ID-JEN-88219',
    email: 'sarah@jenningsfarms.ag',
    phone: '+1 (555) 441-2093',
    address: 'Rural Route 4, Jennings Farmstead, Valley Sector',
    projectName: 'Riverfront Logistics Hub',
    projectType: 'Agricultural Permit',
    submissionDate: '3 days ago',
    status: 'Pending',
    priority: 'Medium',
    landUseType: 'Agricultural / Greenhouse',
    plotArea: '12.40 Hectares',
    location: 'Riverbed Plain Section C',
    summary: 'Integration of high-yield automated greenhouses, organic dynamic soil cells, and smart water usage valves. Complies with riverfront conservation zone thresholds.',
    notes: [],
    checkedDocs: {
      ownershipDeeds: true,
      environmentalImpact: true,
      surveyCoordinates: false
    }
  }
];

export const initialLandPlots: LandPlot[] = [
  {
    id: 'PLOT-4421-B',
    owner: 'Adebayo Infrastructure Ltd.',
    acquisitionDate: '14-OCT-2021',
    zoningType: 'Residential R1',
    totalArea: '450 sqm',
    maxHeight: '12 meters',
    usageStatus: 'Developed',
    status: 'Approved Status: Valid',
    coords: {
      lat: '-1.2921°',
      lng: '36.8219°',
      alt: '1,795m'
    },
    svgPath: 'M 180,180 L 320,195 L 310,290 L 160,275 Z',
    labelX: 230,
    labelY: 240,
    colorHex: '#10b981' // Residential emerald
  },
  {
    id: 'PLOT-5109-C',
    owner: 'Downtown Tech Hub & Partners',
    acquisitionDate: '28-SEP-2022',
    zoningType: 'Commercial C2',
    totalArea: '1,200 sqm',
    maxHeight: '36 meters',
    usageStatus: 'Under Construction',
    status: 'Awaiting Final Survey',
    coords: {
      lat: '-1.2945°',
      lng: '36.8242°',
      alt: '1,791m'
    },
    svgPath: 'M 330,196 L 480,210 L 460,310 L 320,292 Z',
    labelX: 390,
    labelY: 255,
    colorHex: '#3b82f6' // Commercial Blue
  },
  {
    id: 'PLOT-6088-U',
    owner: 'National Environmental Trust',
    acquisitionDate: '05-MAY-2015',
    zoningType: 'Protected Buffer',
    totalArea: '2,800 sqm',
    maxHeight: '0 meters',
    usageStatus: 'Conservation Sanctuary',
    status: 'Approved Status: Valid',
    coords: {
      lat: '-1.2890°',
      lng: '36.8180°',
      alt: '1,802m'
    },
    svgPath: 'M 120,40 L 260,50 L 220,130 L 90,110 Z',
    labelX: 160,
    labelY: 90,
    colorHex: '#8b5cf6' // Protected Purple
  },
  {
    id: 'PLOT-1204-A',
    owner: 'Adegite Land Authority',
    acquisitionDate: '18-AUG-2020',
    zoningType: 'Utility Sector 4',
    totalArea: '890 sqm',
    maxHeight: '15 meters',
    usageStatus: 'Operational Substation',
    status: 'Approved Status: Valid',
    coords: {
      lat: '-1.2960°',
      lng: '36.8202°',
      alt: '1,789m'
    },
    svgPath: 'M 152,277 L 290,293 L 280,390 L 140,370 Z',
    labelX: 205,
    labelY: 335,
    colorHex: '#f97316' // Utility Orange
  }
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'LOG-9932-1',
    user: 'admin_sarah',
    action: 'approved application',
    target: '#LP-2023-0041 (Horizon Estates)',
    time: '2 minutes ago',
    ip: '192.168.1.42',
    type: 'success'
  },
  {
    id: 'LOG-9932-2',
    user: 'sys_bot',
    action: 'triggered automated daily coordinate validation',
    target: 'Vector Boundaries Node B',
    time: '14 minutes ago',
    ip: 'SYSTEM',
    type: 'system'
  },
  {
    id: 'LOG-9932-3',
    user: 'planner_jones',
    action: 'failed login attempt (Unauthorized Location)',
    target: 'Control Room GIS Entry',
    time: '42 minutes ago',
    ip: '45.12.8.21',
    type: 'error'
  },
  {
    id: 'LOG-9932-4',
    user: 'admin_mark',
    action: 'updated global tax zones',
    target: 'Sector-B Substation Grid',
    time: '1 hour ago',
    ip: '192.168.1.15',
    type: 'success'
  },
  {
    id: 'LOG-9932-5',
    user: 'system_auth',
    action: 'registered secure GSL-128 tunnel sequence',
    target: 'Port 443 API',
    time: '2 hours ago',
    ip: '127.0.0.1',
    type: 'system'
  }
];
