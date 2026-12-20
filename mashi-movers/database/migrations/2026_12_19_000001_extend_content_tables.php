<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('service_items', function (Blueprint $table) {
            $table->string('slug')->nullable()->unique()->after('id');
            $table->string('short')->nullable()->after('name');
            $table->json('includes')->nullable()->after('description');
            $table->string('image_path')->nullable()->after('includes');
            $table->string('icon', 20)->default('truck')->after('image_path');
            $table->string('move_type')->nullable()->after('icon');
            $table->unsignedInteger('sort_order')->default(0)->after('active');
        });

        Schema::table('reviews', function (Blueprint $table) {
            $table->string('place')->nullable()->after('author');
            $table->unsignedInteger('sort_order')->default(0)->after('visible');
        });

        Schema::create('faqs', function (Blueprint $table) {
            $table->id();
            $table->string('question');
            $table->text('answer');
            $table->boolean('visible')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('gallery_items', function (Blueprint $table) {
            $table->id();
            $table->string('path');
            $table->string('alt');
            $table->string('category')->default('Moving');
            $table->boolean('visible')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gallery_items');
        Schema::dropIfExists('faqs');
        Schema::table('reviews', function (Blueprint $table) {
            $table->dropColumn(['place', 'sort_order']);
        });
        Schema::table('service_items', function (Blueprint $table) {
            $table->dropColumn(['slug', 'short', 'includes', 'image_path', 'icon', 'move_type', 'sort_order']);
        });
    }
};
