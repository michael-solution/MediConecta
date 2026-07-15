import { PrismaClient } from "@prisma/client";
import { createClient } from "@supabase/supabase-js";

const prisma = new PrismaClient();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SERVICE_ROLE_KEY!;
const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

const DEMO_PASSWORD = "Demo1234!";

const SPECIALTIES = [
  { nameEs: "Medicina General", nameEn: "General Medicine", slug: "medicina-general", icon: "activity" },
  { nameEs: "Pediatría", nameEn: "Pediatrics", slug: "pediatria", icon: "baby" },
  { nameEs: "Cardiología", nameEn: "Cardiology", slug: "cardiologia", icon: "heart-pulse" },
  { nameEs: "Dermatología", nameEn: "Dermatology", slug: "dermatologia", icon: "smile" },
  { nameEs: "Ginecología", nameEn: "Gynecology", slug: "ginecologia", icon: "venus" },
  { nameEs: "Psiquiatría", nameEn: "Psychiatry", slug: "psiquiatria", icon: "brain" },
  { nameEs: "Nutrición", nameEn: "Nutrition", slug: "nutricion", icon: "pill" },
  { nameEs: "Traumatología", nameEn: "Orthopedics", slug: "traumatologia", icon: "bone" },
  { nameEs: "Oftalmología", nameEn: "Ophthalmology", slug: "oftalmologia", icon: "eye" },
];

async function ensureStorageBucket() {
  const { data: buckets } = await supabaseAdmin.storage.listBuckets();
  if (buckets?.some((b) => b.name === "documents")) {
    console.log("Storage bucket 'documents' already exists");
    return;
  }
  const { error } = await supabaseAdmin.storage.createBucket("documents", { public: false });
  if (error) {
    console.error("Failed to create 'documents' storage bucket:", error.message);
  } else {
    console.log("Created private storage bucket 'documents'");
  }
}

async function ensureAuthUser(email: string, name: string, role: "PATIENT" | "DOCTOR" | "ADMIN", extraMetadata: Record<string, unknown> = {}) {
  const { data: existing } = await supabaseAdmin.auth.admin.listUsers();
  const found = existing.users.find((u) => u.email === email);
  if (found) {
    return found.id;
  }

  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: { name, role, ...extraMetadata },
  });

  if (error || !data.user) {
    throw new Error(`Failed to create auth user ${email}: ${error?.message}`);
  }
  return data.user.id;
}

async function main() {
  await ensureStorageBucket();

  await prisma.commissionSetting.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, percentage: 15 },
  });

  const specialtyRecords = await Promise.all(
    SPECIALTIES.map((s) =>
      prisma.specialty.upsert({ where: { slug: s.slug }, update: s, create: s })
    )
  );
  console.log(`Seeded ${specialtyRecords.length} specialties`);

  // Admin
  const adminId = await ensureAuthUser("admin@mediconecta.test", "Admin MediConecta", "ADMIN");
  await prisma.user.upsert({
    where: { id: adminId },
    update: {},
    create: { id: adminId, email: "admin@mediconecta.test", name: "Admin MediConecta", role: "ADMIN", locale: "es" },
  });
  console.log("Seeded admin user: admin@mediconecta.test /", DEMO_PASSWORD);

  // Sample doctor (pre-approved)
  const doctorId = await ensureAuthUser("doctor@mediconecta.test", "Elena Ramírez", "DOCTOR", {
    doctorStatus: "APPROVED",
  });
  await prisma.user.upsert({
    where: { id: doctorId },
    update: {},
    create: {
      id: doctorId,
      email: "doctor@mediconecta.test",
      name: "Elena Ramírez",
      phone: "+504 9999-0001",
      role: "DOCTOR",
      locale: "es",
    },
  });
  await prisma.doctorProfile.upsert({
    where: { userId: doctorId },
    update: {},
    create: {
      userId: doctorId,
      licenseNumber: "HN-12345",
      bio: "Médica general con más de 10 años de experiencia en atención primaria y telemedicina.",
      yearsExperience: 10,
      consultationFee: 25,
      currency: "usd",
      durationMinutes: 30,
      status: "APPROVED",
      specialties: {
        create: [
          { specialtyId: specialtyRecords[0].id },
          { specialtyId: specialtyRecords[2].id },
        ],
      },
    },
  });
  const existingAvailability = await prisma.doctorAvailability.findFirst({ where: { doctorId } });
  if (!existingAvailability) {
    await prisma.doctorAvailability.createMany({
      data: [1, 2, 3, 4, 5].map((dayOfWeek) => ({
        doctorId,
        dayOfWeek,
        startTime: "09:00",
        endTime: "17:00",
      })),
    });
  }
  console.log("Seeded approved doctor: doctor@mediconecta.test /", DEMO_PASSWORD);

  // Sample patient
  const patientId = await ensureAuthUser("patient@mediconecta.test", "Carlos Martínez", "PATIENT");
  await prisma.user.upsert({
    where: { id: patientId },
    update: {},
    create: {
      id: patientId,
      email: "patient@mediconecta.test",
      name: "Carlos Martínez",
      phone: "+504 9999-0002",
      role: "PATIENT",
      locale: "es",
    },
  });
  console.log("Seeded patient: patient@mediconecta.test /", DEMO_PASSWORD);

  console.log("\nSeed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
