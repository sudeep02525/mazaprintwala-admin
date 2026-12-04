'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import ProductForm from '../../../../components/products/ProductForm.jsx';

export default function EditProduct() {
  const { id } = useParams();
  return <ProductForm mode="edit" productId={id} />;
}
