import { internRepository } from "./intern.repository";
import type { InternResponse, InternStatus } from "./intern.types";
import type {
    CreateInternInput,
    UpdateInternInput,
}from "./intern.schema"

export class InternServiceError extends Error{
    constructor(
        message: string,
        public statusCode: number,
        public code: string
    ){
        super(message);
        this.name="InternSericeError";
    }
}



function serializedIntern(intern:{
    _id: {toString(): string};
    firstName : string;
    lastName: string;
    email: string;
    phone?: string;
    department?: string;
    university?: string;
    status: InternStatus;
    createdAt?: Date;
    updatedAt?: Date;
}): InternResponse{
    return{
        id: intern._id.toString(),
        firstName: intern.firstName,
        lastName: intern.lastName,
        email: intern.email,
        phone: intern.phone,
        department: intern.department,
        university:intern.university,
        status: intern.status,
        createdAt: intern.createdAt ?? new Date(),
        updatedAt: intern.updatedAt ?? new Date(),
    };
}

export const internService ={
    async getAll(): Promise<InternResponse[]>{
        const interns = await internRepository.findAll();

        return interns.map(serializedIntern);
    },

    async getById(id: string): Promise<InternResponse>{
        const intern = await internRepository.findById(id);

        if(!intern){
            throw new InternServiceError(
                "Intern not found",
                404,
                "INTERN_NOT_FOUND"
            );
        }
        return serializedIntern(intern);
    },

    async create(
        data: CreateInternInput
    ): Promise<InternResponse>{
        const existingIntern = await internRepository.findByEmail(data.email);

        if (existingIntern) {
      throw new InternServiceError(
        "An intern with this email already exists",
        409,
        "EMAIL_ALREADY_EXISTS"
      );
    }

    const intern = await internRepository.create(data);

    return serializedIntern(intern);
  },

  async update(
    id: string,
    data: UpdateInternInput
  ): Promise<InternResponse> {
    if (data.email) {
      const existingIntern =
        await internRepository.findByEmail(data.email);

      if (
        existingIntern &&
        existingIntern._id.toString() !== id
      ) {
        throw new InternServiceError(
          "An intern with this email already exists",
          409,
          "EMAIL_ALREADY_EXISTS"
        );
      }
    }

    const intern = await internRepository.update(id, data);

    if (!intern) {
      throw new InternServiceError(
        "Intern not found",
        404,
        "INTERN_NOT_FOUND"
      );
    }

    return serializedIntern(intern);
  },

  async deactivate(id: string): Promise<InternResponse> {
    const intern = await internRepository.deactivate(id);

    if (!intern) {
      throw new InternServiceError(
        "Intern not found",
        404,
        "INTERN_NOT_FOUND"
      );
    }

    return serializedIntern(intern);
  },
};