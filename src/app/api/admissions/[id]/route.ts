import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import { parseCanonicalDOB } from "@/lib/dateUtils";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authUser = await getAuthUser(request);
    if (!authUser || (authUser.role !== "ADMIN" && authUser.role !== "ACCOUNTANT")) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    const application = await db.admissionApplication.findUnique({
      where: { id },
      include: {
        enrolledStudent: {
          select: {
            id: true,
            admissionNumber: true,
            rollNumber: true,
            class: {
              select: {
                name: true,
                section: true,
              },
            },
            parentProfile: {
              select: {
                familyCode: true,
              },
            },
          },
        },
        reviewedBy: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
      },
    });

    if (!application) {
      return NextResponse.json({ error: "Admission application not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, application });
  } catch (error: any) {
    console.error("Get admission application error:", error);
    return NextResponse.json({ error: "Failed to fetch application details" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authUser = await getAuthUser(request);
    if (!authUser || (authUser.role !== "ADMIN" && authUser.role !== "ACCOUNTANT")) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    const body = await request.json();
    const {
      status,
      rejectionReason,
      adminRemarks,
      assignedSection,
      studentName,
      classApplied,
      fatherName,
      fatherMobile,
      fatherOccupation,
      fatherAadhaar,
      motherName,
      motherMobile,
      motherOccupation,
      motherAadhaar,
      parentEmail,
      address,
      emergencyName,
      emergencyPhone,
      familyIncome,
      dob,
      gender,
      aadhaar,
      category,
      religion,
      motherTongue,
      nationality,
      disability,
      bloodGroup,
      prevSchoolName,
      prevClassPassed,
      tcNumber,
      transportRequired,
      busStop,
      isRte,
    } = body;

    const ALLOWED_STATUSES = new Set(["PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED"]);
    if (status !== undefined && !ALLOWED_STATUSES.has(status)) {
      return NextResponse.json(
        { error: "Invalid admission status." },
        { status: 400 }
      );
    }

    const existing = await db.admissionApplication.findUnique({
      where: { id },
      select: { id: true, status: true, enrolledStudentId: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Admission application not found." }, { status: 404 });
    }
    if (
      existing.status === "APPROVED" &&
      existing.enrolledStudentId &&
      status !== undefined &&
      status !== "APPROVED"
    ) {
      return NextResponse.json(
        { error: "Approved and enrolled applications cannot be changed back to another status." },
        { status: 400 }
      );
    }

    const cleanPhone = (val: unknown) => {
      const digits = String(val || "").replace(/\D/g, "");
      return digits.length > 10 ? digits.slice(-10) : digits;
    };

    const updateData: any = {};
    if (status !== undefined) updateData.status = status;
    if (rejectionReason !== undefined) updateData.rejectionReason = rejectionReason;
    if (adminRemarks !== undefined) updateData.adminRemarks = adminRemarks;
    if (assignedSection !== undefined) updateData.assignedSection = assignedSection;
    if (studentName !== undefined) updateData.studentName = String(studentName).trim();
    if (classApplied !== undefined) updateData.classApplied = String(classApplied).trim();
    if (fatherName !== undefined) updateData.fatherName = String(fatherName).trim();
    if (fatherMobile !== undefined) {
      const cleaned = cleanPhone(fatherMobile);
      if (cleaned.length !== 10) {
        return NextResponse.json(
          { error: "Please enter a valid 10-digit father mobile number." },
          { status: 400 }
        );
      }
      updateData.fatherMobile = cleaned;
    }
    if (fatherOccupation !== undefined) updateData.fatherOccupation = fatherOccupation ? String(fatherOccupation).trim() : null;
    if (fatherAadhaar !== undefined) updateData.fatherAadhaar = fatherAadhaar ? String(fatherAadhaar).trim() : null;
    if (motherName !== undefined) updateData.motherName = motherName ? String(motherName).trim() : null;
    if (motherMobile !== undefined) updateData.motherMobile = motherMobile ? cleanPhone(motherMobile) || null : null;
    if (motherOccupation !== undefined) updateData.motherOccupation = motherOccupation ? String(motherOccupation).trim() : null;
    if (motherAadhaar !== undefined) updateData.motherAadhaar = motherAadhaar ? String(motherAadhaar).trim() : null;
    if (parentEmail !== undefined) updateData.parentEmail = parentEmail ? String(parentEmail).trim().toLowerCase() : null;
    if (address !== undefined) updateData.address = String(address).trim();
    if (emergencyName !== undefined) updateData.emergencyName = emergencyName ? String(emergencyName).trim() : null;
    if (emergencyPhone !== undefined) updateData.emergencyPhone = emergencyPhone ? cleanPhone(emergencyPhone) || null : null;
    if (familyIncome !== undefined) updateData.familyIncome = familyIncome ? String(familyIncome).trim() : null;
    if (dob !== undefined) updateData.dob = parseCanonicalDOB(dob);
    if (gender !== undefined) updateData.gender = gender || null;
    if (aadhaar !== undefined) updateData.aadhaar = aadhaar ? String(aadhaar).trim() : null;
    if (category !== undefined) updateData.category = category || null;
    if (religion !== undefined) updateData.religion = religion ? String(religion).trim() : null;
    if (motherTongue !== undefined) updateData.motherTongue = motherTongue ? String(motherTongue).trim() : null;
    if (nationality !== undefined) updateData.nationality = nationality ? String(nationality).trim() : null;
    if (disability !== undefined) updateData.disability = disability ? String(disability).trim() : null;
    if (bloodGroup !== undefined) updateData.bloodGroup = bloodGroup ? String(bloodGroup).trim() : null;
    if (prevSchoolName !== undefined) updateData.prevSchoolName = prevSchoolName ? String(prevSchoolName).trim() : null;
    if (prevClassPassed !== undefined) updateData.prevClassPassed = prevClassPassed ? String(prevClassPassed).trim() : null;
    if (tcNumber !== undefined) updateData.tcNumber = tcNumber ? String(tcNumber).trim() : null;
    if (transportRequired !== undefined) updateData.transportRequired = Boolean(transportRequired);
    if (busStop !== undefined) updateData.busStop = busStop ? String(busStop).trim() : null;
    if (isRte !== undefined) updateData.isRte = Boolean(isRte);

    updateData.reviewedById = authUser.userId;

    const updated = await db.admissionApplication.update({
      where: { id },
      data: updateData,
      include: {
        enrolledStudent: true,
        reviewedBy: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, application: updated });
  } catch (error: any) {
    console.error("Update admission application error:", error);
    return NextResponse.json({ error: "Failed to update admission application" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authUser = await getAuthUser(request);
    if (!authUser || authUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized access. Admin privileges required." }, { status: 403 });
    }

    await db.admissionApplication.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Application deleted successfully." });
  } catch (error: any) {
    console.error("Delete admission application error:", error);
    return NextResponse.json({ error: "Failed to delete application" }, { status: 500 });
  }
}
