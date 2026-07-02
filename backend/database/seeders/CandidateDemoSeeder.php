<?php

namespace Database\Seeders;

use App\Models\Application;
use App\Models\ApplicationTimeline;
use App\Models\Candidate;
use App\Models\RegistrationLink;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class CandidateDemoSeeder extends Seeder
{
    public function run(): void
    {
        $links = RegistrationLink::all();

        $candidates = [
            [
                'full_name' => 'Rajesh Kumar',
                'email' => 'rajesh.kumar@example.com',
                'mobile' => '9876543210',
                'whatsapp_number' => '9876543210',
                'password' => 'password123',
                'highest_qualification' => 'B.Tech',
                'specialization' => 'Computer Science',
                'passing_year' => '2020',
                'total_experience' => 4.5,
                'current_company' => 'Infosys',
                'current_designation' => 'Software Engineer',
                'current_salary' => 800000,
                'expected_salary' => 1200000,
                'preferred_location' => 'Bangalore, Mumbai',
                'technical_skills' => 'Java, Spring Boot, React, MySQL, AWS',
            ],
            [
                'full_name' => 'Priya Sharma',
                'email' => 'priya.sharma@example.com',
                'mobile' => '9876543211',
                'whatsapp_number' => '9876543211',
                'password' => 'password123',
                'highest_qualification' => 'M.Tech',
                'specialization' => 'Information Technology',
                'passing_year' => '2019',
                'total_experience' => 5.0,
                'current_company' => 'TCS',
                'current_designation' => 'Senior Developer',
                'current_salary' => 1000000,
                'expected_salary' => 1500000,
                'preferred_location' => 'Pune, Bangalore',
                'technical_skills' => 'Python, Django, PostgreSQL, Docker',
            ],
            [
                'full_name' => 'Amit Patel',
                'email' => 'amit.patel@example.com',
                'mobile' => '9876543212',
                'password' => 'password123',
                'highest_qualification' => 'B.E.',
                'specialization' => 'Electronics',
                'passing_year' => '2021',
                'total_experience' => 3.0,
                'current_company' => 'Wipro',
                'current_designation' => 'Full Stack Developer',
                'current_salary' => 600000,
                'expected_salary' => 900000,
                'preferred_location' => 'Ahmedabad, Remote',
                'technical_skills' => 'JavaScript, Node.js, MongoDB, Vue.js',
            ],
            [
                'full_name' => 'Sneha Reddy',
                'email' => 'sneha.reddy@example.com',
                'mobile' => '9876543213',
                'password' => 'password123',
                'highest_qualification' => 'MCA',
                'specialization' => 'Software Engineering',
                'passing_year' => '2022',
                'total_experience' => 2.0,
                'current_company' => 'Tech Mahindra',
                'current_designation' => 'Junior Developer',
                'current_salary' => 450000,
                'expected_salary' => 700000,
                'preferred_location' => 'Hyderabad',
                'technical_skills' => 'React, TypeScript, GraphQL, Firebase',
            ],
            [
                'full_name' => 'Vikram Singh',
                'email' => 'vikram.singh@example.com',
                'mobile' => '9876543214',
                'password' => 'password123',
                'highest_qualification' => 'B.Tech',
                'specialization' => 'Information Technology',
                'passing_year' => '2018',
                'total_experience' => 6.5,
                'current_company' => 'Accenture',
                'current_designation' => 'Lead Developer',
                'current_salary' => 1500000,
                'expected_salary' => 2200000,
                'preferred_location' => 'Delhi NCR, Remote',
                'technical_skills' => 'Java, Microservices, Kubernetes, Kafka, AWS',
            ],
        ];

        $statuses = ['submitted', 'under_review', 'pending', 'approved', 'rejected', 'interview_scheduled', 'selected'];

        foreach ($candidates as $index => $data) {
            $link = $links->random();
            $year = date('Y');
            $candidateId = 'CAND' . $year . str_pad(random_int(1, 999999), 6, '0', STR_PAD_LEFT);
            $applicationId = 'APP' . $year . str_pad(random_int(1, 999999), 6, '0', STR_PAD_LEFT);

            $candidate = Candidate::create(array_merge($data, [
                'candidate_id' => $candidateId,
                'registration_link_id' => $link->id,
                'status' => 'active',
                'registration_date' => now()->subDays(rand(1, 30)),
            ]));

            $status = $statuses[$index % count($statuses)];

            $application = Application::create([
                'candidate_id' => $candidate->id,
                'application_id' => $applicationId,
                'status' => $status,
            ]);

            ApplicationTimeline::create([
                'application_id' => $application->id,
                'candidate_id' => $candidate->id,
                'previous_status' => null,
                'new_status' => 'submitted',
                'notes' => 'Application submitted.',
            ]);

            if ($status !== 'submitted') {
                ApplicationTimeline::create([
                    'application_id' => $application->id,
                    'candidate_id' => $candidate->id,
                    'previous_status' => 'submitted',
                    'new_status' => $status,
                    'notes' => 'Status updated by admin.',
                ]);
            }
        }
    }
}