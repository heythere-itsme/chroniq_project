"use client";
import React from 'react'
import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormMessage } from '../ui/form'
import { Input } from '../ui/input';

export const FormInput = <T extends FieldValues>({
  form,
  name,
  placeholder,
  type = "text",
}: {
  form: UseFormReturn<T>;
  name: Path<T>;
  placeholder: string;
  type?: string;
}) => {
  return (
    <div className='space-y-2'>
      <h5>{placeholder}</h5>
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormControl>
            <Input placeholder={placeholder} type={type} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
    </div>
  );
};


export default FormInput