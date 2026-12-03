'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import TemplateForm from '@/components/templates/TemplateForm';

export default function EditTemplatePage() {
  const params = useParams();
  return <TemplateForm mode="edit" templateId={params?.id} />;
}
