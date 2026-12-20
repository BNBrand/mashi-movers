<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $all = [
            'leads.manage', 'quotes.manage', 'jobs.manage', 'jobs.own', 'calendar.view', 'customers.manage',
            'invoices.manage', 'content.manage', 'reviews.manage', 'pricing.manage', 'reports.view',
            'users.manage', 'settings.manage',
        ];
        foreach ($all as $p) {
            Permission::findOrCreate($p, 'web');
        }

        Role::findOrCreate('admin', 'web')->syncPermissions($all);
        Role::findOrCreate('staff', 'web')->syncPermissions(['leads.manage', 'quotes.manage', 'jobs.manage', 'calendar.view', 'customers.manage']);
        Role::findOrCreate('crew', 'web')->syncPermissions(['jobs.own']);
    }
}
