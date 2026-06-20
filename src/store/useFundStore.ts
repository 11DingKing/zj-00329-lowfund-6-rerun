import { create } from 'zustand';
import type {
  FundApplication,
  FundPoolCalculated,
  ExpertScores,
  PreliminaryScores,
  ApprovalScores,
  Milestone,
} from '../../shared/types';

type UserRole = 'enterprise' | 'admin' | null;

interface FundStoreState {
  applications: FundApplication[];
  fundPool: FundPoolCalculated | null;
  currentUser: { role: UserRole; enterpriseName?: string } | null;
  loading: boolean;
  error: string | null;

  fetchApplications: () => Promise<void>;
  fetchApplicationsByEnterprise: (name: string) => Promise<void>;
  fetchApplicationById: (id: string) => Promise<FundApplication | null>;
  fetchFundPool: () => Promise<void>;
  createApplication: (data: Partial<FundApplication>) => Promise<FundApplication | null>;
  doPreliminary: (id: string, body: {
    pass: boolean;
    opinion: string;
    reviewer: string;
    scores?: PreliminaryScores;
  }) => Promise<void>;
  doExpertScore: (id: string, body: {
    scores: ExpertScores;
    reviewer: string;
    opinion: string;
    passThreshold?: number;
  }) => Promise<void>;
  doApprove: (id: string, body: {
    approvedAmount: number;
    reviewer: string;
    opinion: string;
    milestones?: Omit<Milestone, 'id' | 'status'>[];
    scores?: ApprovalScores;
  }) => Promise<{ success: boolean; inQueue?: boolean; data?: FundApplication } | null>;
  reviewMilestone: (
    id: string,
    milestoneId: string,
    body: { pass: boolean; opinion: string; reviewer: string }
  ) => Promise<void>;
  releaseFund: (id: string, milestoneId: string) => Promise<void>;
  completeApplication: (id: string, body?: { reviewer?: string; opinion?: string }) => Promise<void>;
  fetchQueue: () => Promise<FundApplication[]>;
  processQueue: () => Promise<void>;
  setUser: (role: UserRole, enterpriseName?: string) => void;
  clearError: () => void;
}

const BASE_URL = '/api';

async function safeFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `请求失败: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const useFundStore = create<FundStoreState>((set, get) => ({
  applications: [],
  fundPool: null,
  currentUser: null,
  loading: false,
  error: null,

  fetchApplications: async () => {
    set({ loading: true, error: null });
    try {
      const data = await safeFetch<FundApplication[]>(`${BASE_URL}/applications`);
      set({ applications: data, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  fetchApplicationsByEnterprise: async (name: string) => {
    set({ loading: true, error: null });
    try {
      const data = await safeFetch<FundApplication[]>(
        `${BASE_URL}/applications/enterprise/${encodeURIComponent(name)}`
      );
      set({ applications: data, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  fetchApplicationById: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const data = await safeFetch<FundApplication>(`${BASE_URL}/applications/${id}`);
      set((state) => {
        const exists = state.applications.some((a) => a.id === id);
        const apps = exists
          ? state.applications.map((a) => (a.id === id ? data : a))
          : [...state.applications, data];
        return { applications: apps, loading: false };
      });
      return data;
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      return null;
    }
  },

  fetchFundPool: async () => {
    set({ loading: true, error: null });
    try {
      const data = await safeFetch<FundPoolCalculated>(`${BASE_URL}/fund-pool`);
      set({ fundPool: data, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  createApplication: async (data) => {
    set({ loading: true, error: null });
    try {
      const created = await safeFetch<FundApplication>(`${BASE_URL}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      await Promise.all([get().fetchApplications(), get().fetchFundPool()]);
      return created;
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      return null;
    }
  },

  doPreliminary: async (id, body) => {
    set({ loading: true, error: null });
    try {
      await safeFetch(`${BASE_URL}/applications/${id}/preliminary`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      await get().fetchApplications();
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  doExpertScore: async (id, body) => {
    set({ loading: true, error: null });
    try {
      await safeFetch(`${BASE_URL}/applications/${id}/expert-score`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      await get().fetchApplications();
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  doApprove: async (id, body) => {
    set({ loading: true, error: null });
    try {
      const result = await safeFetch<{
        success: boolean;
        inQueue?: boolean;
        data?: FundApplication;
      }>(`${BASE_URL}/applications/${id}/approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      await Promise.all([get().fetchApplications(), get().fetchFundPool()]);
      return result;
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      return null;
    }
  },

  reviewMilestone: async (id, milestoneId, body) => {
    set({ loading: true, error: null });
    try {
      await safeFetch(`${BASE_URL}/applications/${id}/milestones/${milestoneId}/review`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      await get().fetchApplications();
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  releaseFund: async (id, milestoneId) => {
    set({ loading: true, error: null });
    try {
      await safeFetch(`${BASE_URL}/applications/${id}/milestones/${milestoneId}/release`, {
        method: 'PUT',
      });
      await Promise.all([get().fetchApplications(), get().fetchFundPool()]);
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  completeApplication: async (id, body) => {
    set({ loading: true, error: null });
    try {
      await safeFetch(`${BASE_URL}/applications/${id}/complete`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body ?? {}),
      });
      await Promise.all([get().fetchApplications(), get().fetchFundPool()]);
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  fetchQueue: async () => {
    set({ loading: true, error: null });
    try {
      const data = await safeFetch<FundApplication[]>(`${BASE_URL}/queue`);
      set({ loading: false });
      return data;
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      return [];
    }
  },

  processQueue: async () => {
    set({ loading: true, error: null });
    try {
      await safeFetch(`${BASE_URL}/queue/process`, { method: 'PUT' });
      await Promise.all([get().fetchApplications(), get().fetchFundPool()]);
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  setUser: (role, enterpriseName) => {
    set({ currentUser: role ? { role, enterpriseName } : null });
  },

  clearError: () => set({ error: null }),
}));
