import type { Profile } from "@shared/schema";

export function generateAgreementText(physician: Profile, np: Profile): string {
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `COLLABORATIVE PRACTICE AGREEMENT

This Collaborative Practice Agreement ("Agreement") is entered into on ${today}, by and between:

COLLABORATING PHYSICIAN:
${physician.fullName}
NPI: ${physician.npiNumber}
${physician.deaNumber ? `DEA: ${physician.deaNumber}` : ""}
Specialty: ${physician.specialty}
Location: ${physician.location}

and

NURSE PRACTITIONER:
${np.fullName}
NPI: ${np.npiNumber}
${np.deaNumber ? `DEA: ${np.deaNumber}` : ""}
Specialty: ${np.specialty}
Location: ${np.location}

WHEREAS, the parties wish to establish a collaborative practice relationship in accordance with applicable state laws and regulations governing advanced practice nursing.

1. PURPOSE AND SCOPE

1.1 Purpose
This Agreement establishes the framework for collaboration between the Physician and the Nurse Practitioner in providing healthcare services to patients.

1.2 Scope of Practice
The Nurse Practitioner shall provide patient care services within their education, training, certification, and competence in the specialty of ${np.specialty}${np.subspecialty ? ` (subspecialty: ${np.subspecialty})` : ""}. Services may include but are not limited to:
- Patient assessment and diagnosis
- Development and implementation of treatment plans
- Ordering and interpreting diagnostic tests
- Prescribing medications and treatments
- Patient education and counseling

2. PRACTICE SETTING AND COLLABORATION TYPE

2.1 Location of Practice
Primary practice location: ${np.location}
Collaboration Type: ${np.collaborationType}

2.2 Telehealth Services
${np.telehealthAvailable ? "Both parties agree that services may be provided via telehealth modalities in accordance with state and federal regulations." : "Services will be provided primarily in-person."}

3. PRESCRIPTIVE AUTHORITY

3.1 Medication Prescribing
The Nurse Practitioner may prescribe medications, including controlled substances where authorized by state law and the Nurse Practitioner's DEA registration, in accordance with:
- Applicable state and federal laws
- The Nurse Practitioner's scope of practice
- This collaborative agreement
- Best practice standards and clinical guidelines

3.2 DEA Registration
${np.hasDea ? `The Nurse Practitioner maintains an active DEA registration (${np.deaNumber}) and may prescribe controlled substances in accordance with applicable laws and regulations.` : "The Nurse Practitioner will coordinate with the Physician for prescribing controlled substances as needed."}

4. ELECTRONIC MEDICAL RECORDS

4.1 EMR Systems
The parties shall utilize compatible electronic medical record systems for documentation and communication:
- Physician EMR: ${physician.emrSystems.join(", ")}
- NP EMR: ${np.emrSystems.join(", ")}

4.2 Documentation Standards
All patient encounters, treatments, and prescriptions shall be promptly documented in the EMR system in accordance with professional standards and legal requirements.

5. CONSULTATION AND CHART REVIEW

5.1 Availability for Consultation
The Physician agrees to be available for consultation ${np.collaborationType === "Remote" ? "via telecommunication (phone, video, secure messaging)" : "in-person and via telecommunication"} during the following schedule:
${(physician.availability as any)?.hours || "standard practice hours"}
Days: ${(physician.availability as any)?.days?.join(", ") || "as needed"}

5.2 Chart Review Requirements
The Physician shall conduct periodic chart reviews of patient care provided by the Nurse Practitioner. The frequency and scope of chart review shall be determined based on:
- Complexity of patient population
- Experience level of the Nurse Practitioner
- State regulatory requirements
- Quality assurance protocols

Minimum chart review: Monthly review of a representative sample of patient charts

5.3 Quality Assurance
The parties agree to participate in regular quality assurance meetings to review:
- Patient outcomes
- Clinical protocols
- Areas for improvement
- Continuing education needs

6. SUPERVISION AND OVERSIGHT

6.1 Level of Supervision
${physician.role === "Physician" && np.role === "NP" ? `This agreement establishes a collaborative relationship. The level of physician involvement shall be appropriate to the:
- Clinical situation
- Practice setting
- Experience of the Nurse Practitioner
- Requirements of state law

The Nurse Practitioner shall practice with appropriate autonomy while maintaining open communication with the Physician for consultation on complex cases.` : ""}

6.2 Referral Protocols
The Nurse Practitioner shall refer or consult with the Physician regarding:
- Cases outside the NP's scope of practice or comfort level
- Complex or unusual clinical presentations
- Cases requiring specialized expertise
- As required by state law or facility policy

7. PROFESSIONAL CREDENTIALS AND COMPLIANCE

7.1 Licensure
Both parties represent that they hold current, active, and unrestricted licenses to practice in ${np.state} and any other states where services are provided.

7.2 Continuing Education
Both parties agree to maintain appropriate continuing education and professional development.

7.3 Malpractice Insurance
${physician.malpracticeCoverage && np.malpracticeCoverage ? "Both parties maintain professional liability/malpractice insurance appropriate to their scope of practice." : "The parties acknowledge the importance of maintaining adequate malpractice coverage."}

8. TERM AND TERMINATION

8.1 Term
This Agreement shall commence on the date first written above and shall continue until terminated by either party.

8.2 Termination
Either party may terminate this Agreement with thirty (30) days written notice to the other party. Termination shall be immediate in the event of:
- Loss of license or DEA registration
- Disciplinary action affecting practice privileges
- Failure to maintain required insurance
- Material breach of this Agreement

8.3 Obligations Upon Termination
Upon termination, both parties shall ensure appropriate transition of patient care and shall maintain confidentiality of all patient information.

9. GENERAL PROVISIONS

9.1 Governing Law
This Agreement shall be governed by the laws of the State of ${np.state}.

9.2 Entire Agreement
This Agreement constitutes the entire understanding between the parties and supersedes all prior agreements or understandings.

9.3 Amendments
This Agreement may be amended only by written agreement signed by both parties.

9.4 Professional Independence
Nothing in this Agreement creates an employment relationship, partnership, or joint venture between the parties.


SIGNATURES:

_________________________________     Date: __________
${physician.fullName}, ${physician.specialty}
Collaborating Physician


_________________________________     Date: __________
${np.fullName}, ${np.specialty}
Nurse Practitioner


---
Generated by MedMatch Platform
Template Version: 1.0
This is a template agreement and should be reviewed by legal counsel familiar with applicable state laws and regulations before execution.
`;
}
