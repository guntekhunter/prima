export type CreateLeadPayload = {
  name: string;
  phone_number: string;
  branch_id: string;
  address: string;
  nominal: number;
  platform_id: string;
  user_id: string;
  created_at?: string;
};
export type Lead = {
  id: number;
  name: string;
  phone_number: string;
  address: string;
  nominal: number;

  branch_id: string;
  status_id: string;
  platform_id: string;
  created_at?: string;

  branches?: { name: string } | null;
  status?: { name: string } | null;
  platform?: { name: string } | null;
};

export type CreateExpensePayload = {
  category_id: string;
  description: string;
  amount: number;
  branch_id: string;
  created_by: string;
};

export type ProjectCustomer = {
  name: string;
  phone: string;
  email: string;
  address: string;
  branch: string;
  projectName: string;
  nominal: number;
  brief: string;
};

export type ProjectRoom = {
  id: string;
  name: string;
  dimensions: string;
  notes: string;
  walls: {
    name: string;
    dimensions: string;
    image: string;
  }[];
};

export type ProjectReference = {
  id: string;
  title: string;
  image: string;
};

export type ProjectDesign = {
  id: string;
  version: number;
  title: string;
  date: string;
  uploadedBy: string;
  status: string;
  image: string;
};

export type ProjectHistoryType =
  | "created"
  | "survey"
  | "design"
  | "revision"
  | "status";

export type ProjectHistoryItem = {
  id: string;
  title: string;
  description: string;
  user: string;
  date: string;
  time: string;
  type: ProjectHistoryType;
};
