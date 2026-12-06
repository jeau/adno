import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faCircleArrowDown, faCircleArrowLeft, faCircleArrowRight, faCircleArrowUp, faCirclePlay } from "@fortawesome/free-solid-svg-icons"

import { getAnnotationRotation, toMicroRotation } from "../../Utils/orientation"

import "./AnnotationBadges.css"

const QUARTER_ICONS = {
    90: faCircleArrowRight,
    180: faCircleArrowDown,
    270: faCircleArrowLeft
}

export function hasAudio(annotation) {
    if (Array.isArray(annotation.body) && annotation.body.length > 0) {
        const resource = annotation.body.find(body => body.type === "SpecificResource")

        return Boolean(resource?.source?.id)
    }

    return false
}

export function AnnotationBadges({ annotation, defaultRotation, translate }) {
    const microRotation = toMicroRotation(getAnnotationRotation(annotation), defaultRotation)
    const turned = microRotation !== 0
    const orientationTip = `${translate('annotation.orientation')} : +${microRotation}°`
    const sound = hasAudio(annotation)

    if (!turned && !sound) {
        return null
    }

    return (
        <div className="anno-card-badges">
            {turned &&
                <div className="tooltip tooltip-bottom z-50" data-tip={orientationTip}>
                    <span className="anno-badge anno-badge--orientation">
                        <FontAwesomeIcon icon={QUARTER_ICONS[microRotation] || faCircleArrowUp}
                            style={QUARTER_ICONS[microRotation] ? undefined : { transform: `rotate(${microRotation}deg)` }} />
                    </span>
                </div>
            }

            {sound &&
                <div className="tooltip tooltip-bottom z-50" data-tip={translate('annotation.sound')}>
                    <span className="anno-badge anno-badge--sound">
                        <FontAwesomeIcon icon={faCirclePlay} />
                    </span>
                </div>
            }
        </div>
    )
}
