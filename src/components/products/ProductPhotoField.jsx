'use client';

import React from 'react';
import ImageUploadField from '../common/ImageUploadField.jsx';

export default function ProductPhotoField({ value = '', onChange }) {
  return (
    <ImageUploadField
      label="Product photo"
      value={value}
      onChange={onChange}
      folder="maaza-printwala/products"
      emptyLabel="No photo"
      previewClassName="w-28 h-28"
      help="Uploads directly to Cloudinary under maaza-printwala/products."
      confirmMessage="Delete this photo from the product and Cloudinary?"
    />
  );
}
