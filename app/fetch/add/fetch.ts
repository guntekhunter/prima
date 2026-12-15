import { CreateExpensePayload, CreateLeadPayload } from "@/app/types/types";
import axios from "axios";

export const createLead = async (payload: CreateLeadPayload) => {
  const res = await axios.post("/api/add/leads", payload);
  return res.data;
};

export const createExpense = async (payload: CreateExpensePayload) => {
  const res = await axios.post("/api/add/expanses", payload);
  return res.data;
};

export const createProject = async (formData: FormData) => {
  const res = await axios.post("/api/add/projects", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};

export const uploadProjectDesign = async (formData: FormData) => {
  const res = await axios.post("/api/add/project_designs", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};

export const uploadProjectSurvey = async (formData: FormData) => {
  const res = await axios.post("/api/add/project_survey", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};
