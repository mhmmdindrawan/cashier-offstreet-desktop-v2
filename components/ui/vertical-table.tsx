import * as React from 'react';

import { cn } from '@/lib/utils';

import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';

const VerticalTable = (props: React.ComponentProps<typeof Table>) => {
    return <Table {...props} />;
};

const VerticalTableBody = (props: React.ComponentProps<typeof TableBody>) => {
    return <TableBody {...props} />;
};

const VerticalTableRow = ({ className, ...props }: React.ComponentProps<typeof TableRow>) => {
    return (
        <TableRow
            className={cn('*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r', className)}
            {...props}
        />
    );
};

const VerticalTableTitle = ({ className, ...props }: React.ComponentProps<typeof TableCell>) => {
    return <TableCell className={cn('bg-muted/50 py-2 font-medium', className)} {...props} />;
};

const VerticalTableContent = ({ className, ...props }: React.ComponentProps<typeof TableCell>) => {
    return (
        <TableCell
            data-wrap={true}
            className={cn('py-2 data-[wrap=false]:whitespace-nowrap data-[wrap=true]:whitespace-normal', className)}
            {...props}
        />
    );
};

export { VerticalTable, VerticalTableBody, VerticalTableContent, VerticalTableRow, VerticalTableTitle };
