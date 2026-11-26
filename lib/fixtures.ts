export const sampleOffer = {
  offer: "Congratulations! You have been selected for a remote internship at Northstar Talent Lab. To reserve your training slot, pay ₹2,500 as a refundable registration fee today. Act immediately to secure the position.",
  companyName: "Northstar Talent Lab",
  recruiterEmail: "",
  website: "",
  offerUrl: "",
}

export const sampleReports = [
  { id: "demo-fee", category: "Upfront fee", title: "A registration fee before onboarding", summary: "A message offered an internship and asked the applicant to pay a refundable registration fee to reserve a place." },
  { id: "demo-domain", category: "Impersonation", title: "Recruiter contacted from an unrelated domain", summary: "An applicant received an offer from an email address on a domain unrelated to the company’s independently found careers site." },
  { id: "demo-otp", category: "Sensitive information", title: "An OTP request during screening", summary: "A sender asked an applicant to forward a verification code to continue an interview process." },
] as const
