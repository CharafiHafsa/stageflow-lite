export type InternStatus = "ACTIVE" | "INACTIVE" | "PENDING" | "SUSPENDED";

export interface Intern{
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    department?: string;
    university?: string;
    status: InternStatus;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface InternResponse{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    department?: string;
    university?: string;
    status: InternStatus;
    createdAt: Date;
    updatedAt: Date;
}