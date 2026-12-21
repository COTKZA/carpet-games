import { api, getApiErrorMessage } from "@/lib/api";
import type {
  CreateQuestionPayload,
  CreateQuizSetPayload,
  QuizQuestion,
  QuizSet,
} from "@/types/admin";
import { toastError, toastSuccess } from "@/utils/toast";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ADMIN_DASHBOARD_KEY } from "./dashboard.service";
import { ADMIN_ROOMS_KEY } from "./rooms.service";

export const ADMIN_QUIZZES_KEY = ["admin", "quizzes"] as const;

export const getAdminQuizzes = async (search?: string): Promise<QuizSet[]> => {
  const trimmed = search?.trim();
  const res = await api.get<{ data: QuizSet[] }>("/admin/quizzes", {
    params: trimmed ? { search: trimmed } : undefined,
  });
  return res.data.data;
};

export const createQuizSet = async (
  payload: CreateQuizSetPayload,
): Promise<{ data: QuizSet; message: string }> => {
  const res = await api.post<{ data: QuizSet; message: string }>(
    "/admin/quizzes",
    payload,
  );
  return res.data;
};

export const updateQuizSet = async (params: {
  id: number;
  payload: CreateQuizSetPayload;
}): Promise<{ data: QuizSet; message: string }> => {
  const res = await api.patch<{ data: QuizSet; message: string }>(
    `/admin/quizzes/${params.id}`,
    params.payload,
  );
  return res.data;
};

export const deleteQuizSet = async (
  id: number,
): Promise<{ data: { id: number }; message: string }> => {
  const res = await api.delete<{ data: { id: number }; message: string }>(
    `/admin/quizzes/${id}`,
  );
  return res.data;
};

function buildQuestionFormData(payload: CreateQuestionPayload): FormData {
  const formData = new FormData();
  formData.append("text", payload.text);
  formData.append("choices", JSON.stringify(payload.choices));
  formData.append("correctIndex", String(payload.correctIndex));
  formData.append("timeLimitSec", String(payload.timeLimitSec));
  if (payload.basePoints !== undefined) {
    formData.append("basePoints", String(payload.basePoints));
  }
  if (payload.imageFile) {
    formData.append("image", payload.imageFile);
  }
  if (payload.removeImage) {
    formData.append("removeImage", "true");
  }
  return formData;
}

export const addQuestionToQuiz = async (params: {
  quizSetId: number;
  payload: CreateQuestionPayload;
}): Promise<{ data: QuizQuestion; message: string }> => {
  const formData = buildQuestionFormData(params.payload);
  const res = await api.post<{ data: QuizQuestion; message: string }>(
    `/admin/quizzes/${params.quizSetId}/questions`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return res.data;
};

export const updateQuestionInQuiz = async (params: {
  quizSetId: number;
  questionId: number;
  payload: CreateQuestionPayload;
}): Promise<{ data: QuizQuestion; message: string }> => {
  const formData = buildQuestionFormData(params.payload);
  const res = await api.patch<{ data: QuizQuestion; message: string }>(
    `/admin/quizzes/${params.quizSetId}/questions/${params.questionId}`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return res.data;
};

export const deleteQuestionFromQuiz = async (params: {
  quizSetId: number;
  questionId: number;
}): Promise<{ data: { id: number }; message: string }> => {
  const res = await api.delete<{ data: { id: number }; message: string }>(
    `/admin/quizzes/${params.quizSetId}/questions/${params.questionId}`,
  );
  return res.data;
};

export const useAdminQuizzes = (search?: string) => {
  const trimmed = search?.trim() ?? "";
  return useQuery({
    queryKey: [...ADMIN_QUIZZES_KEY, trimmed],
    queryFn: () => getAdminQuizzes(trimmed || undefined),
    placeholderData: keepPreviousData,
  });
};

export const useCreateQuizSet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createQuizSet,
    onSuccess: (res) => {
      toastSuccess(res.message || "สร้างชุดคำถามสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_QUIZZES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถสร้างชุดคำถามได้"));
    },
  });
};

export const useUpdateQuizSet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateQuizSet,
    onSuccess: (res) => {
      toastSuccess(res.message || "แก้ไขชุดคำถามสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_QUIZZES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_ROOMS_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถแก้ไขชุดคำถามได้"));
    },
  });
};

export const useDeleteQuizSet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteQuizSet,
    onSuccess: (res) => {
      toastSuccess(res.message || "ลบชุดคำถามสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_QUIZZES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถลบชุดคำถามได้"));
    },
  });
};

export const useAddQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addQuestionToQuiz,
    onSuccess: (res) => {
      toastSuccess(res.message || "เพิ่มคำถามสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_QUIZZES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_ROOMS_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถเพิ่มคำถามได้"));
    },
  });
};

export const useUpdateQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateQuestionInQuiz,
    onSuccess: (res) => {
      toastSuccess(res.message || "แก้ไขคำถามสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_QUIZZES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_ROOMS_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถแก้ไขคำถามได้"));
    },
  });
};

export const useDeleteQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteQuestionFromQuiz,
    onSuccess: (res) => {
      toastSuccess(res.message || "ลบคำถามสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_QUIZZES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_ROOMS_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถลบคำถามได้"));
    },
  });
};
