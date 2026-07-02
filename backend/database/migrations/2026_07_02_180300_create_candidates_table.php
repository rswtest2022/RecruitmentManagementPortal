<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('candidates', function (Blueprint $table) {
            $table->id();
            $table->string('candidate_id')->unique();
            $table->string('full_name');
            $table->string('email')->unique();
            $table->string('mobile');
            $table->string('whatsapp_number')->nullable();
            $table->string('password');
            $table->date('dob')->nullable();
            $table->enum('gender', ['male', 'female', 'other'])->nullable();
            $table->text('address')->nullable();
            $table->string('highest_qualification')->nullable();
            $table->string('specialization')->nullable();
            $table->string('passing_year')->nullable();
            $table->decimal('total_experience', 5, 2)->default(0);
            $table->string('current_company')->nullable();
            $table->string('current_designation')->nullable();
            $table->decimal('current_salary', 12, 2)->nullable();
            $table->decimal('expected_salary', 12, 2)->nullable();
            $table->string('preferred_location')->nullable();
            $table->text('technical_skills')->nullable();
            $table->string('resume_path')->nullable();
            $table->string('resume_original_name')->nullable();
            $table->foreignId('registration_link_id')->nullable()->constrained()->nullOnDelete();
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->timestamp('email_verified_at')->nullable();
            $table->string('email_verification_token')->nullable();
            $table->string('password_reset_token')->nullable();
            $table->timestamp('password_reset_expires_at')->nullable();
            $table->timestamp('registration_date')->useCurrent();
            $table->rememberToken();
            $table->timestamps();

            $table->index('mobile');
            $table->index('status');
            $table->index('registration_date');
            $table->index('highest_qualification');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('candidates');
    }
};
