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

const SAMPLE_DOCTORS = [
  {
    email: "doctor2@mediconecta.test",
    name: "Ricardo Fúnez",
    phone: "+504 9999-0011",
    licenseNumber: "HN-20981",
    bio: "Cardiólogo especializado en prevención y seguimiento remoto de enfermedades cardiovasculares.",
    yearsExperience: 14,
    consultationFee: 35,
    specialtySlugs: ["cardiologia"],
    avatarUrl: "https://images.unsplash.com/photo-1758691463582-11aea602cd4a?auto=format&fit=crop&w=400&q=80",
  },
  {
    email: "doctor3@mediconecta.test",
    name: "Gabriela Ochoa",
    phone: "+504 9999-0012",
    licenseNumber: "HN-20982",
    bio: "Pediatra dedicada al cuidado infantil integral, desde control de niño sano hasta consultas de urgencia leve.",
    yearsExperience: 8,
    consultationFee: 28,
    specialtySlugs: ["pediatria"],
    avatarUrl: "https://images.unsplash.com/photo-1758691463393-a2aa9900af8a?auto=format&fit=crop&w=400&q=80",
  },
  {
    email: "doctor4@mediconecta.test",
    name: "Manuel Zelaya",
    phone: "+504 9999-0013",
    licenseNumber: "HN-20983",
    bio: "Dermatólogo con enfoque en diagnóstico temprano de afecciones de la piel a través de teleconsulta.",
    yearsExperience: 11,
    consultationFee: 30,
    specialtySlugs: ["dermatologia"],
    avatarUrl: "https://images.unsplash.com/photo-1758691463384-771db2f192b3?auto=format&fit=crop&w=400&q=80",
  },
  {
    email: "doctor5@mediconecta.test",
    name: "Sofía Bendaña",
    phone: "+504 9999-0014",
    licenseNumber: "HN-20984",
    bio: "Ginecóloga con amplia experiencia en salud reproductiva y acompañamiento prenatal a distancia.",
    yearsExperience: 12,
    consultationFee: 32,
    specialtySlugs: ["ginecologia"],
    avatarUrl: "https://images.unsplash.com/photo-1758691463333-c79215e8bc3b?auto=format&fit=crop&w=400&q=80",
  },
  {
    email: "doctor6@mediconecta.test",
    name: "Diego Paredes",
    phone: "+504 9999-0015",
    licenseNumber: "HN-20985",
    bio: "Psiquiatra enfocado en ansiedad, depresión y bienestar emocional mediante terapia y seguimiento en línea.",
    yearsExperience: 9,
    consultationFee: 30,
    specialtySlugs: ["psiquiatria"],
    avatarUrl: "https://images.unsplash.com/photo-1758691461932-d0aa0ebf6b31?auto=format&fit=crop&w=400&q=80",
  },
  {
    email: "doctor7@mediconecta.test",
    name: "Valeria Handal",
    phone: "+504 9999-0016",
    licenseNumber: "HN-20986",
    bio: "Nutrióloga clínica especializada en planes de alimentación personalizados y manejo de peso.",
    yearsExperience: 7,
    consultationFee: 22,
    specialtySlugs: ["nutricion"],
    avatarUrl: "https://images.unsplash.com/photo-1758691462743-f9fc9e430d39?auto=format&fit=crop&w=400&q=80",
  },
];

async function ensureStorageBucket() {
  const { data: buckets } = await supabaseAdmin.storage.listBuckets();

  if (buckets?.some((b) => b.name === "documents")) {
    console.log("Storage bucket 'documents' already exists");
  } else {
    const { error } = await supabaseAdmin.storage.createBucket("documents", { public: false });
    if (error) {
      console.error("Failed to create 'documents' storage bucket:", error.message);
    } else {
      console.log("Created private storage bucket 'documents'");
    }
  }

  // Avatars are shown directly via <img>/next-image with no per-request auth check,
  // so the bucket is public (unlike the private "documents" bucket above).
  if (buckets?.some((b) => b.name === "avatars")) {
    console.log("Storage bucket 'avatars' already exists");
  } else {
    const { error } = await supabaseAdmin.storage.createBucket("avatars", {
      public: true,
      fileSizeLimit: "5MB",
      allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "image/gif"],
    });
    if (error) {
      console.error("Failed to create 'avatars' storage bucket:", error.message);
    } else {
      console.log("Created public storage bucket 'avatars'");
    }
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
  await prisma.user.update({
    where: { id: doctorId },
    data: { avatarUrl: "https://images.unsplash.com/photo-1758691462651-611d730c5272?auto=format&fit=crop&w=400&q=80" },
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

  // Additional showcase doctors — real portrait photos, varied specialties, all pre-approved
  for (const sample of SAMPLE_DOCTORS) {
    const sampleId = await ensureAuthUser(sample.email, sample.name, "DOCTOR", { doctorStatus: "APPROVED" });
    await prisma.user.upsert({
      where: { id: sampleId },
      update: { avatarUrl: sample.avatarUrl },
      create: {
        id: sampleId,
        email: sample.email,
        name: sample.name,
        phone: sample.phone,
        role: "DOCTOR",
        locale: "es",
        avatarUrl: sample.avatarUrl,
      },
    });
    await prisma.doctorProfile.upsert({
      where: { userId: sampleId },
      update: {},
      create: {
        userId: sampleId,
        licenseNumber: sample.licenseNumber,
        bio: sample.bio,
        yearsExperience: sample.yearsExperience,
        consultationFee: sample.consultationFee,
        currency: "usd",
        durationMinutes: 30,
        status: "APPROVED",
        specialties: {
          create: sample.specialtySlugs.map((slug) => ({
            specialtyId: specialtyRecords.find((s) => s.slug === slug)!.id,
          })),
        },
      },
    });
    const hasAvailability = await prisma.doctorAvailability.findFirst({ where: { doctorId: sampleId } });
    if (!hasAvailability) {
      await prisma.doctorAvailability.createMany({
        data: [1, 2, 3, 4, 5].map((dayOfWeek) => ({
          doctorId: sampleId,
          dayOfWeek,
          startTime: "08:00",
          endTime: "16:00",
        })),
      });
    }
    console.log(`Seeded showcase doctor: ${sample.email} /`, DEMO_PASSWORD);
  }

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
