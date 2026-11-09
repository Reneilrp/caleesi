<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class MediaController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Media::with('uploader:id,name')->latest()->get());
    }

    public function store(Request $request): JsonResponse
    {
        abort_unless($request->user()->isParent(), 403);

        $validated = $request->validate([
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,mp4,mov,webm', 'max:51200'],
            'caption' => ['nullable', 'string', 'max:255'],
            'taken_at' => ['nullable', 'date'],
        ]);

        $file = $request->file('file');
        $media = Media::create([
            'uploader_id' => $request->user()->id,
            'file_path' => $file->store('media'),
            'file_type' => $file->getMimeType() && str_starts_with($file->getMimeType(), 'video/')
                ? 'video'
                : 'image',
            'caption' => $validated['caption'] ?? null,
            'file_size' => $file->getSize(),
            'taken_at' => $validated['taken_at'] ?? null,
        ]);

        return response()->json($media->load('uploader:id,name'), 201);
    }

    public function download(Media $media): Response
    {
        return Storage::download($media->file_path);
    }

    public function content(Media $media): Response
    {
        return response()->file(Storage::path($media->file_path), [
            'Content-Disposition' => 'inline; filename="' . basename($media->file_path) . '"',
        ]);
    }
}
