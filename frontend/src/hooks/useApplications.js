import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { applicationService } from "../services/applicationService";

export function useApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applicationService.list()
      .then(({ data }) => setApplications(data.data.applications))
      .finally(() => setLoading(false));
  }, []);

  const createApplication = async (payload) => {
    const { data } = await applicationService.create(payload);
    setApplications((current) => [data.data.application, ...current]);
    toast.success(data.message);
  };

  const updateApplication = async (id, payload) => {
    const { data } = await applicationService.update(id, payload);
    setApplications((current) =>
      current.map((item) => (item._id === id ? data.data.application : item))
    );
    toast.success(data.message);
  };

  const deleteApplication = async (id) => {
    const { data } = await applicationService.remove(id);
    setApplications((current) => current.filter((item) => item._id !== id));
    toast.success(data.message);
  };

  return {
    applications,
    loading,
    createApplication,
    updateApplication,
    deleteApplication,
  };
}
