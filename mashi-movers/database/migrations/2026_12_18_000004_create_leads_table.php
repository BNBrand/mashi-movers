<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->string('reference')->unique();
            $table->foreignId('customer_id')->constrained()->cascadeOnDelete();
            $table->string('source')->default('website');
            $table->string('move_type');
            $table->boolean('is_urgent')->default(false)->index();
            $table->string('pickup_address')->nullable();
            $table->string('dropoff_address')->nullable();
            $table->date('move_date')->nullable();
            $table->string('home_size')->nullable();
            $table->json('special_items')->nullable();
            $table->text('notes')->nullable();
            $table->string('status')->default('new')->index();
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leads');
    }
};
