export type FacilityFormState = {
  id?: string;
  name: string;
  kind: string;
  city: string;
  postalCode: string;
  street: string;
  contactPerson: string;
  phone: string;
  email: string;
  note: string;
};

export function newFacilityFormState(): FacilityFormState {
  return {
    name: "",
    kind: "",
    city: "",
    postalCode: "",
    street: "",
    contactPerson: "",
    phone: "",
    email: "",
    note: "",
  };
}