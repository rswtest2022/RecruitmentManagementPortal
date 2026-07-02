<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('candidate_id')->constrained()->cascadeOnDelete();
            $table->string('application_id')->unique();

            $table->enum('status', [
                'submitted',
                'under_review',
                'pending',
                'approved',
                'rejected',
                'cancelled',
                'interview_scheduled',
                'interview_completed',
                'selected',
            ])->default('submitted');

            $table->text('remarks')->nullable();
            $table->text('internal_notes')->nullable();

            $table->datetime('interview_scheduled_at')->nullable();
            $table->string('interview_location')->nullable();
            $table->string('interview_type')->nullable();
            $table->text('interview_notes')->nullable();

            $table->foreignId('processed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('status');
            $table->index('candidate_id');
            $table->index('application_id');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('applications');
    }
};
