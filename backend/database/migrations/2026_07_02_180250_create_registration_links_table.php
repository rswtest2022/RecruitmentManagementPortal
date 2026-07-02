<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('registration_links', function (Blueprint $table) {
            $table->id();
            $table->string('token')->unique()->comment('Unique secure registration token');
            $table->string('name')->nullable()->comment('Campaign or source name');
            $table->string('source')->nullable()->comment('Source identifier e.g. linkedin, referral');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('is_active')->default(true);
            $table->integer('max_registrations')->nullable()->comment('Max registrations allowed via this link');
            $table->integer('registrations_count')->default(0);
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();

            $table->index('token');
            $table->index('is_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('registration_links');
    }
};