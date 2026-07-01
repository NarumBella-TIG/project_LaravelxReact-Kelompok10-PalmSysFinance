export default function SelectInput({ className = '', children, ...props }) {
    return (
        <select
            {...props}
            className={
                'block w-full rounded-xl border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:border-blue-500 dark:focus:ring-blue-500 ' +
                className
            }
        >
            {children}
        </select>
    );
}
