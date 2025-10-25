import { Session } from '../types/proposal.types';

export const mockSessions: Session[] = [
  {
    id: 'session-1',
    name: 'TechCorp Enterprise',
    date: '2 hours ago',
    status: 'completed',
    invoices: ['INV-2024-001', 'INV-2024-002'],
    value: '$2.4M',
    aiScore: 92,
    stage: 'Negotiation',
    probability: 85
  },
  {
    id: 'session-2',
    name: 'GlobalSoft Inc',
    date: 'Yesterday',
    status: 'completed',
    invoices: ['INV-2024-003'],
    value: '$1.8M',
    aiScore: 78,
    stage: 'Proposal',
    probability: 65
  },
  {
    id: 'session-3',
    name: 'DataFlow Systems',
    date: '3 days ago',
    status: 'processing',
    invoices: ['INV-2024-004', 'INV-2024-005'],
    value: '$3.2M',
    aiScore: 95,
    stage: 'Due Diligence',
    probability: 90
  }
];