<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()['cache']->forget('spatie.permission.cache');

        $modules = ['dashboard', 'candidates', 'registration-links', 'applications', 'resumes', 'reports', 'users', 'settings', 'activity-logs'];
        $actions = ['view', 'create', 'edit', 'delete'];

        foreach ($modules as $module) {
            foreach ($actions as $action) {
                Permission::firstOrCreate(['name' => "{$action} {$module}"]);
            }
        }

        // Super Administrator - all permissions
        $superAdmin = Role::firstOrCreate(['name' => 'Super Administrator']);
        $superAdmin->syncPermissions(Permission::all());

        // HR Administrator - most permissions except user management
        $hrAdmin = Role::firstOrCreate(['name' => 'HR Administrator']);
        $hrAdmin->syncPermissions(Permission::whereNotIn('name', ['delete users', 'create users', 'edit users'])->get());

        // Recruiter - limited permissions
        $recruiter = Role::firstOrCreate(['name' => 'Recruiter']);
        $recruiter->syncPermissions([
            'view dashboard',
            'view candidates', 'edit candidates',
            'view registration-links', 'create registration-links',
            'view applications', 'edit applications',
            'view resumes',
            'view reports',
        ]);
    }
}