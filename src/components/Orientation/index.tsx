import { useEffect, useRef, useState, type KeyboardEvent } from "react"

import { normalizeAngle, toMicroRotation, toStoredRotation } from "../../Utils/orientation"
import type { Target } from "../../Utils/targets"
import { AngleInput } from "./AngleInput"
import { OrientationDial } from "./OrientationDial"
import { RotatedZonePreview } from "./RotatedZonePreview"

type Translate = (key: string, options?: Record<string, unknown>) => string

type OrientationActions = {
    setRotation(groupId: string, degrees: number | null): void,
    previewRotation(degrees: number): void,
    endPreview(): void
}

type Draft = {
    base: number | null,
    degrees: number
}

type Props = {
    groupId: string,
    rotation: number | null,
    defaultRotation: number | undefined,
    target: Target | null,
    actions: OrientationActions,
    translate: Translate
}

export function OrientationPopover({ groupId, rotation, defaultRotation, target, actions, translate }: Props) {
    const [open, setOpen] = useState(false)
    const rootRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!open) {
            return
        }

        const closeOnOutsidePress = (event: PointerEvent) => {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
                setOpen(false)
            }
        }

        document.addEventListener('pointerdown', closeOnOutsidePress, true)

        return () => document.removeEventListener('pointerdown', closeOnOutsidePress, true)
    }, [open])

    const [draft, setDraft] = useState<Draft | null>(null)

    const projectRotation = normalizeAngle(defaultRotation || 0)

    const storedMicroRotation = Math.round(toMicroRotation(rotation, projectRotation))
    const draftIsCurrent = draft !== null && draft.base === rotation
    const microRotationShown = draftIsCurrent ? draft.degrees : storedMicroRotation
    const rotationOnScreen = normalizeAngle(projectRotation + microRotationShown)

    useEffect(() => {
        if (open) {
            actions.previewRotation(rotationOnScreen)
        }
    }, [open, rotationOnScreen])

    useEffect(() => {
        if (!open) {
            return
        }

        return () => actions.endPreview()
    }, [open])

    const label = microRotationShown === 0 ? '0°' : `+${microRotationShown}°`

    const toggleOpen = () => {
        setOpen(!open)
    }

    const closeOnEscape = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape') {
            setOpen(false)
        }
    }

    const showDraft = (degrees: number) => {
        setDraft({
            base: rotation,
            degrees
        })
    }

    const commitMicroRotation = (microRotation: number) => {
        showDraft(microRotation)
        actions.setRotation(groupId, toStoredRotation(microRotation, projectRotation))
    }

    return (
        <div ref={rootRef} className="orientation-root">
            <span className="zone-group-orientation">
                <span>{translate('editor.orientation')}</span>
                <button type="button"
                    className="zone-group-angle"
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    onClick={toggleOpen}>
                    {label}
                </button>
            </span>

            {open &&
                <div className="orientation-popover" role="dialog" onKeyDown={closeOnEscape}>
                    <div className="orientation-popover-row">
                        <OrientationDial
                            value={microRotationShown}
                            label={translate('editor.orientation_dial')}
                            onPreview={showDraft}
                            onCommit={commitMicroRotation} />

                        <RotatedZonePreview target={target} degrees={rotationOnScreen} />
                    </div>

                    <div className="orientation-popover-row">
                        <AngleInput
                            value={storedMicroRotation}
                            label={translate('editor.orientation_degrees')}
                            onCommit={commitMicroRotation} />
                        <span>°</span>
                    </div>

                    <p className="orientation-hint">{translate('editor.orientation_free_hint')}</p>
                </div>
            }
        </div>
    )
}
