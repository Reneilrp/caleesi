<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('conversations', function (Blueprint $table) {
            $table->text('pinned_note')->nullable()->after('name');
            $table->foreignId('highlighted_user_id')
                ->nullable()
                ->after('pinned_note')
                ->constrained('users')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('conversations', function (Blueprint $table) {
            $table->dropConstrainedForeignId('highlighted_user_id');
            $table->dropColumn('pinned_note');
        });
    }
};
