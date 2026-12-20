<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class CreateAdmin extends Command
{
    protected $signature = 'domora:create-admin {email} {name=Administrator} {--password= : Defaults to the ADMIN_PASSWORD environment variable}';
    protected $description = 'Create or promote an administrator account';

    public function handle(): int
    {
        $password = $this->option('password') ?: env('ADMIN_PASSWORD');
        if (!$password || strlen($password) < 8) {
            $this->error('Provide --password or ADMIN_PASSWORD (min 8 characters).');
            return self::FAILURE;
        }
        User::updateOrCreate(
            ['email' => $this->argument('email')],
            ['name' => $this->argument('name'), 'password' => Hash::make($password), 'role' => 'admin'],
        );
        $this->info('Administrator ready.');
        return self::SUCCESS;
    }
}
