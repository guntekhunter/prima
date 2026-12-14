import axios from "axios";

export const updateLead = async (
    id: string | number,
    payload: Record<string, any>
) => {
    const res = await axios.patch(
        `/api/leads/${id}`,
        payload
    );

    return res.data;
};

export const updateProject = async (id: string, formData: FormData) => {
  const res = await axios.patch(`/api/update/projects/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};
