import React from 'react';

export function AboutUsView() {
  return (
    <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="vtu-card overflow-hidden">
        <div className="vtu-card-header">
          About VTU Student Examination Results &amp; GPA Tracking Portal
        </div>
        <div className="p-5 sm:p-6 space-y-4 text-xs sm:text-sm text-[#333333] leading-relaxed">
          <p>
            The <strong>VTU Student Examination Results and GPA Tracking Portal</strong> is designed for students of{' '}
            <strong>Visvesvaraya Technological University (VTU), Belagavi</strong> to inspect semester-wise examination
            marks, calculate Choice Based Credit System (CBCS) SGPA and CGPA accurately, and maintain a private
            academic record.
          </p>

          <div className="border border-[#dee2e6] bg-[#f8f9fa] p-4 rounded-[2px] space-y-2">
            <h3 className="font-bold text-[#003366] uppercase text-xs tracking-wider">
              Official CBCS GPA Formulas
            </h3>
            <ul className="list-disc pl-5 space-y-1 font-mono text-xs">
              <li>SGPA = Σ(Course Credits × Grade Points) / Σ(Semester Credits)</li>
              <li>CGPA = Σ(Course Credits × Grade Points) / Σ(Total Credits across completed semesters)</li>
              <li>VTU Percentage Equivalent = (CGPA − 0.75) × 10</li>
            </ul>
          </div>

          <p>
            All student accounts and academic records are protected by authenticated session access and row-level
            database policies so each student can access only their own private records.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ContactView() {
  return (
    <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="vtu-card overflow-hidden">
        <div className="vtu-card-header">
          Contact &amp; University Examination Cell Information
        </div>
        <div className="p-5 sm:p-6 space-y-4 text-xs sm:text-sm text-[#333333]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-[#dee2e6] bg-[#f8f9fa] p-4 rounded-[2px]">
              <h3 className="font-bold text-[#003366] uppercase text-xs mb-2">University Headquarters</h3>
              <p className="font-semibold">Visvesvaraya Technological University (VTU)</p>
              <p>“Jnana Sangama”, Machhe</p>
              <p>Belagavi - 590 018, Karnataka, India</p>
            </div>

            <div className="border border-[#dee2e6] bg-[#f8f9fa] p-4 rounded-[2px]">
              <h3 className="font-bold text-[#003366] uppercase text-xs mb-2">Portal Support</h3>
              <p>For official marks card discrepancies, contact your college examination section or VTU Registrar (Evaluation).</p>
              <p className="mt-2 font-mono text-xs text-[#003366]">Official Results: https://results.vtu.ac.in</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
