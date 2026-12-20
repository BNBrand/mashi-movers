<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('job_crew', function (Blueprint $table) {
            $table->foreignId('moving_job_id')->constrained('moving_jobs')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->primary(['moving_job_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('job_crew');
    }
};
