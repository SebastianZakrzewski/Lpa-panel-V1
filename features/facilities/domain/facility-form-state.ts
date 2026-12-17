export type FacilityFormState = {
  id?: string;
  name: string;
  kind: string;
  city: string;
  postalCode: string;
  street: string;
  voivodeshipCode: string;
  countyCode: string;
  rspo: string;
  website: string;
  contactPerson: string;
  contactPosition: string;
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
    voivodeshipCode: "",
    countyCode: "",
    rspo: "",
    website: "",
    contactPerson: "",
    contactPosition: "",
    phone: "",
    email: "",
    note: "",
  };
}