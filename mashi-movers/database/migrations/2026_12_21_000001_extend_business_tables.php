<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone', 30)->nullable()->after('email');
        });

        Schema::table('quotes', function (Blueprint $table) {
            $table->text('notes')->nullable()->after('status');
            $table->date('valid_until')->nullable()->after('notes');
            $table->string('accepted_ip', 45)->nullable()->after('accepted_name');
        });

        Schema::table('invoices', function (Blueprint $table) {
            $table->date('issued_on')->nullable()->after('status');
            $table->text('notes')->nullable()->after('issued_on');
            $table->string('secure_token', 64)->nullable()->unique()->after('notes');
        });
    }

    public function down(): void
    {
        Schema::table('invoices', fn (Blueprint $t) => $t->dropColumn(['issued_on', 'notes', 'secure_token']));
        Schema::table('quotes', fn (Blueprint $t) => $t->dropColumn(['notes', 'valid_until', 'accepted_ip']));
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn('phone'));
    }
};
