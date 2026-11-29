export const sampleOffer = {
  offer: "Congratulations! You have been selected for a remote internship at Northstar Talent Lab. To reserve your training slot, pay ₹2,500 as a refundable registration fee today. Act immediately to secure the position.",
  companyName: "Northstar Talent Lab",
  recruiterEmail: "",
  website: "",
  offerUrl: "",
  registrationConsent: false,
}

export function isSampleOffer(input: { offer: string; companyName?: string; recruiterEmail?: string; website?: string; offerUrl?: string }) {
  return input.offer === sampleOffer.offer && (input.companyName ?? "") === sampleOffer.companyName &&
    !(input.recruiterEmail || input.website || input.offerUrl)
}
