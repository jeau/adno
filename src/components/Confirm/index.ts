import Swal from "sweetalert2"

import "./Confirm.css"

type ConfirmationRequest = {
    title: string,
    confirmLabel: string,
    cancelLabel: string,
    destructive: boolean
}

type ConfirmationAnswer = 'confirmed' | 'cancelled' | 'dismissed'

export async function askChoice({ title, confirmLabel, cancelLabel, destructive }: ConfirmationRequest): Promise<ConfirmationAnswer> {
    const confirmButtonClass = destructive ? 'btn btn-sm btn-error' : 'btn btn-sm btn-primary'

    const result = await Swal.fire({
        title,
        showCancelButton: true,
        confirmButtonText: confirmLabel,
        cancelButtonText: cancelLabel,
        reverseButtons: true,
        buttonsStyling: false,
        showClass: {
            popup: ''
        },
        hideClass: {
            popup: ''
        },
        customClass: {
            popup: 'confirm-popup',
            title: 'confirm-title',
            actions: 'confirm-actions',
            confirmButton: confirmButtonClass,
            cancelButton: 'btn btn-sm btn-ghost'
        }
    })

    if (result.isConfirmed) {
        return 'confirmed'
    }

    return result.dismiss === Swal.DismissReason.cancel ? 'cancelled' : 'dismissed'
}

export async function askConfirmation(request: ConfirmationRequest): Promise<boolean> {
    const answer = await askChoice(request)

    return answer === 'confirmed'
}
