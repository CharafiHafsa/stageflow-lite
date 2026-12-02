import mongoose from "mongoose";
import { internshipRepository } from "./internship.repository";
import type {
  CreateInternshipInput,
  UpdateInternshipInput,
} from "./internship.schema";
import type { InternshipResponse } from "./internship.types";

export class InternshipServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code: string
  ) {
    super(message);
    this.name = "InternshipServiceError";
  }
}

type InternshipDocument = Awaited<
  ReturnType<typeof internshipRepository.findAll>
>[number];
function serializeInternship(internship: InternshipDocument): InternshipResponse {
  return {
    id: internship._id.toString(),
    title: internship.title,
    company: internship.company,
    description: internship.description,
    startDate: internship.startDate,
    endDate: internship.endDate,
    supervisorName: internship.supervisorName,
    supervisorEmail: internship.supervisorEmail,
    internIds: internship.interns.map((id: mongoose.Types.ObjectId) =>
      id.toString()
    ),
    status: internship.status,
    createdAt: internship.createdAt,
    updatedAt: internship.updatedAt,
  };
}

function validateInternIds(ids: string[]) {
  if (!ids.every((id) => mongoose.isValidObjectId(id))) {
    throw new InternshipServiceError(
      "One or more intern IDs are invalid",
      400,
      "INVALID_INTERN_ID"
    );
  }
}

export const internshipService = {
  async getAll(): Promise<InternshipResponse[]> {
    const internships = await internshipRepository.findAll();
    return internships.map(serializeInternship);
  },

  async getById(id: string): Promise<InternshipResponse> {
    const internship = await internshipRepository.findById(id);

    if (!internship) {
      throw new InternshipServiceError(
        "Internship not found", 404, "INTERNSHIP_NOT_FOUND"
      );
    }

    return serializeInternship(internship);
  },

  async create(data: CreateInternshipInput): Promise<InternshipResponse> {
    validateInternIds(data.internIds);

    const internship = await internshipRepository.create(data);
    return serializeInternship(internship);
  },

  async update(
    id: string,
    data: UpdateInternshipInput
  ): Promise<InternshipResponse> {
    if (data.internIds) {
      validateInternIds(data.internIds);
    }

    const internship = await internshipRepository.update(id, data);

    if (!internship) {
      throw new InternshipServiceError(
        "Internship not found", 404, "INTERNSHIP_NOT_FOUND"
      );
    }

    return serializeInternship(internship);
  },

  async delete(id: string): Promise<void> {
    const internship = await internshipRepository.delete(id);

    if (!internship) {
      throw new InternshipServiceError(
        "Internship not found", 404, "INTERNSHIP_NOT_FOUND"
      );
    }
  },
};