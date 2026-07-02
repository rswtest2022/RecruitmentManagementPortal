<?php

namespace Database\Seeders;

use App\Models\RegistrationLink;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class RegistrationLinksSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::first();

        $sources = [
            ['name' => 'LinkedIn Campaign', 'source' => 'linkedin'],
            ['name' => 'Naukri Campaign', 'source' => 'naukri'],
            ['name' => 'Employee Referral', 'source' => 'referral'],
            ['name' => 'Walk-in Drive', 'source' => 'walk-in'],
        ];

        foreach ($sources as $source) {
            RegistrationLink::create([
                'token' => Str::random(40),
                'name' => $source['name'],
                'source' => $source['source'],
                'created_by' => $user->id,
                'is_active' => true,
            ]);
        }
    }
}