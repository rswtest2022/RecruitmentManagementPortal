<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $superAdmin = User::firstOrCreate(
            ['email' => 'admin@recruitment.com'],
            [
                'name' => 'Super Administrator',
                'password' => Hash::make('password123'),
                'phone' => '+91 9999999999',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );
        $superAdmin->assignRole('Super Administrator');

        $hrAdmin = User::firstOrCreate(
            ['email' => 'hr@recruitment.com'],
            [
                'name' => 'HR Administrator',
                'password' => Hash::make('password123'),
                'phone' => '+91 8888888888',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );
        $hrAdmin->assignRole('HR Administrator');

        $recruiter = User::firstOrCreate(
            ['email' => 'recruiter@recruitment.com'],
            [
                'name' => 'John Recruiter',
                'password' => Hash::make('password123'),
                'phone' => '+91 7777777777',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );
        $recruiter->assignRole('Recruiter');
    }
}