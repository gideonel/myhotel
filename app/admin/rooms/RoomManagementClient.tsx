"use client";

import { useState, useEffect } from 'react';
import ImageUpload from '@/components/ui/ImageUpload';
import { useToast } from '@/components/ui/Toast';
import { getImageSrc } from '@/lib/getImageSrc';
import Image from 'next/image';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export default function RoomManagementPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any>(null); // add/edit
  const [viewRoom, setViewRoom] = useState<any>(null); // view
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const { push } = useToast();

  const amenitiesList = [
    'Wi-Fi',
    'Air Conditioning',
    'Mini Bar',
    'Room Service',
    'Sea View',
    'Pool Access'
  ];

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/rooms');
      const data = await res.json();
      if (data?.rooms) setRooms(data.rooms);
    } catch (error) {
      console.error('Failed to fetch rooms', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget as HTMLFormElement);
    setLoading(true);
    console.log('Submitting room form. Selected images count:', images?.length || 0);

    const payload: any = {
      roomNumber: form.get('roomNumber'),
      type: form.get('type'),
      price: Number(form.get('price')),
      capacity: Number(form.get('capacity')),
      description: form.get('description'),
      status: form.get('status'),
      images: selectedRoom?.images || [],
      amenities: form.getAll('amenities'),
    };

    try {
      if (selectedRoom) {
        const res = await fetch(`/api/rooms/${selectedRoom._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data?.success) {
          // If there are new image files selected, upload them via PATCH (formData)
          if (images && images.length > 0) {
            try {
              const formData = new FormData();
              images.forEach((file) => formData.append('image', file as any));
              const uploadRes = await fetch(`/api/rooms/${selectedRoom._id}`, {
                method: 'PATCH',
                body: formData,
                credentials: 'include',
              });
              const uploadData = await uploadRes.json();
              if (!uploadData?.success) {
                console.error('Image upload failed:', uploadData?.error || 'Unknown error');
                push({ type: 'error', message: `Image upload failed: ${uploadData?.error || 'Unknown'}` });
              } else {
                console.log(`Successfully uploaded ${uploadData.uploaded?.length || 0} images`);
                push({ type: 'success', message: `Uploaded ${uploadData.uploaded?.length || 0} images` });
                // clear selected files only on successful upload
                setImages([]);
              }
            } catch (e) {
              console.error('Failed to upload images for room update', e);
              push({ type: 'error', message: 'Failed to upload images for room update' });
            }
          }

          fetchRooms();
          setIsModalOpen(false);
          setSelectedRoom(null);
        }
      } else {
        // Create room with multipart form (fields + images) so it's atomic
        try {
          const formData = new FormData();
          formData.append('roomNumber', String(payload.roomNumber || ''));
          formData.append('type', String(payload.type || ''));
          formData.append('price', String(payload.price || ''));
          formData.append('capacity', String(payload.capacity || ''));
          formData.append('description', String(payload.description || ''));
          formData.append('status', String(payload.status || 'available'));
          (payload.amenities || []).forEach((a: string) => formData.append('amenities', a));
          // Append images selected in the client
          if (images && images.length > 0) images.forEach((f) => formData.append('image', f as any));

          const res = await fetch('/api/rooms', {
            method: 'POST',
            body: formData,
            credentials: 'include',
          });

          const data = await res.json();
          if (!data?.success) {
            console.error('Create room failed:', data?.error || 'Unknown');
            push({ type: 'error', message: `Create failed: ${data?.error || 'Unknown error'}` });
          } else {
            console.log('Room created with images:', data);
            push({ type: 'success', message: 'Room created successfully' });
            // Clear images only after successful create+upload
            setImages([]);
            fetchRooms();
            setIsModalOpen(false);
          }
        } catch (e) {
          console.error('Failed to create room (multipart):', e);
          push({ type: 'error', message: 'Failed to create room. See console for details.' });
        }
        }
    } catch (error) {
      console.error('Failed to save room', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (room: any) => {
    setSelectedRoom(room);
    setIsModalOpen(true);
  };

  const handleView = (room: any) => {
    setViewRoom(room);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this room? This will permanently remove the room and any associated images. Continue?')) return;
    try {
      const res = await fetch(`/api/rooms/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data?.success) fetchRooms();
    } catch (error) {
      console.error('Failed to delete room', error);
    }
  };

  const handleRemoveImage = async (url: string) => {
    if (!selectedRoom) return;

    try {
      setLoading(true);
      const res = await fetch(`/api/rooms/${selectedRoom._id}/remove-image`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ imageUrl: url }),
      });

      const data = await res.json();
      if (data?.success) {
        setSelectedRoom({
          ...selectedRoom,
          images: selectedRoom.images.filter((img: string) => img !== url),
        });
      }
    } catch (error) {
      console.error('Failed to remove image', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-navy-blue">Rooms Management</h1>
        <Button onClick={() => setIsModalOpen(true)}>Add New Room</Button>
      </div>

      {/* Rooms Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room Number</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center">Loading...</td>
              </tr>
            ) : (
              rooms.map((room) => (
                <tr key={room._id}>
                  <td className="px-6 py-4 whitespace-nowrap">{room.roomNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{room.type}</td>
                  <td className="px-6 py-4 whitespace-nowrap">${room.price}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{room.status}</td>
                  <td className="px-6 py-4 whitespace-nowrap flex gap-2">
                    <Button onClick={() => handleView(room)}>View</Button>
                    <Button onClick={() => handleEdit(room)}>Edit</Button>
                    <Button variant="danger" onClick={() => handleDelete(room._id)}>Delete</Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedRoom(null);
          }}
          title={selectedRoom ? 'Edit Room' : 'Add New Room'}
        >
          <div className="max-h-[80vh] overflow-y-auto p-4 text-white">
            <form onSubmit={handleSubmit} className="space-y-4 max-w-xl w-full mx-auto text-white">
              {/* Room Number */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">Room Number</label>
                <Input name="roomNumber" required defaultValue={selectedRoom?.roomNumber || ''}/>
              </div>
              {/* Room Type */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">Room Type</label>
                <Input name="type" required defaultValue={selectedRoom?.type || ''}/>
              </div>
              {/* Price */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">Price</label>
                <Input type="number" name="price" required defaultValue={selectedRoom?.price || ''}/>
              </div>
              {/* Capacity */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">Capacity</label>
                <Input type="number" name="capacity" required defaultValue={selectedRoom?.capacity || ''}/>
              </div>
              {/* Amenities */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">Amenities</label>
                <div className="grid grid-cols-2 gap-2">
                  {amenitiesList.map((amenity) => (
                    <label key={amenity} className="flex items-center gap-2 text-white">
                      <input
                        type="checkbox"
                        name="amenities"
                        value={amenity}
                        defaultChecked={selectedRoom?.amenities?.includes(amenity)}
                        className="h-4 w-4 text-amber-900 focus:ring-amber-900 border-gray-300 rounded"
                      />
                      <span>{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>
              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">Description</label>
                <textarea
                  name="description"
                  rows={3}
                  defaultValue={selectedRoom?.description || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold bg-white text-black"
                  required
                />
              </div>
              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">Status</label>
                <select
                  name="status"
                  defaultValue={selectedRoom?.status || 'available'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold bg-white text-black"
                  required
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
              {/* Images */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">Room Images</label>
                <ImageUpload
                  maxFiles={5}
                  onChange={setImages}
                  existingImages={selectedRoom?.images || []}
                  onRemoveExisting={handleRemoveImage}
                />
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <Button type="button" variant="outline" onClick={() => { setIsModalOpen(false); setSelectedRoom(null); }}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={loading}>{selectedRoom ? 'Update Room' : 'Create Room'}</Button>
              </div>
            </form>
          </div>
        </Modal>
      )}

      {/* View Room Modal */}
      {viewRoom && (
        <Modal
          isOpen={!!viewRoom}
          onClose={() => setViewRoom(null)}
          title={`Room ${viewRoom.roomNumber} Details`}
        >
          <div className="space-y-4 text-black max-h-[80vh] overflow-y-auto">
            <p><strong>Type:</strong> {viewRoom.type}</p>
            <p><strong>Price:</strong> ${viewRoom.price}</p>
            <p><strong>Capacity:</strong> {viewRoom.capacity}</p>
            <p><strong>Status:</strong> {viewRoom.status}</p>
            <p><strong>Description:</strong> {viewRoom.description}</p>

            <div>
              <strong>Amenities:</strong>
              <ul className="list-disc list-inside ml-4">
                {viewRoom.amenities.map((a: string) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>

            <div>
              <strong>Images:</strong>
              {viewRoom.images.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {viewRoom.images.map((img: string, idx: number) => {
                    const src = getImageSrc(img);
                    const useUnoptimized = src.startsWith('data:') || src.startsWith('blob:');
                    return (
                      <div key={idx} className="relative w-full h-32 rounded-md overflow-hidden">
                        <Image src={src} alt={`Room ${viewRoom.roomNumber}`} fill className="object-cover" {...(useUnoptimized ? { unoptimized: true, loader: () => src } : {})} />
                      </div>
                    );
                  })}
                </div>
              ) : <p>No images available</p>}
            </div>

            <div className="mt-4 flex justify-end">
              <Button onClick={() => setViewRoom(null)}>Close</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
