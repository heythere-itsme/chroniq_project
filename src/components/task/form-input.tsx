"use client";
import React from 'react'
import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormMessage } from '../ui/form'
import { Input } from '../ui/input';

import { cn } from '@/lib/utils';

export const FormInput = <T extends FieldValues>({
  form,
  name,
  placeholder,
  type = "text",
  rightAdornment,
  onFocusField,
  onBlurField,
}: {
  form: UseFormReturn<T>;
  name: Path<T>;
  placeholder: string;
  type?: string;
  rightAdornment?: React.ReactNode;
  onFocusField?: () => void;
  onBlurField?: () => void;
}) => {
  return (
    <div className='space-y-1.5 w-full'>
      <h5 className='text-sm font-medium leading-normal'>{placeholder}</h5>
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <div className='relative flex items-center w-full'>
                <Input
                  placeholder={placeholder}
                  type={type}
                  {...field}
                  onFocus={onFocusField}
                  onBlur={() => {
                    field.onBlur();
                    onBlurField?.();
                  }}
                  className={cn(rightAdornment && "pr-10")}
                />
                {rightAdornment && (
                  <div className='absolute right-2.5 flex items-center justify-center'>
                    {rightAdornment}
                  </div>
                )}
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};


export default FormInput