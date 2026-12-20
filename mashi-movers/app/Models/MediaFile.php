<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MediaFile extends Model
{
    protected $fillable = ['path', 'type', 'moving_job_id', 'lead_id'];
}
