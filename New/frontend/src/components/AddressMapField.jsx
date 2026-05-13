import { useEffect, useRef, useState } from "react";
import { lookupPostalCode, previewLocation } from "../api/client";

function normalizePostalCode(value) {
  return value.replace(/\D/g, "").slice(0, 8);
}

function formatPostalCode(value) {
  const digits = normalizePostalCode(value);

  if (digits.length <= 5) {
    return digits;
  }

  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function AddressMapField({
  postalCode,
  address,
  onPostalCodeChange,
  onAddressChange,
  onPreviewResolved
}) {
  const [preview, setPreview] = useState(null);
  const [confirmedSignature, setConfirmedSignature] = useState("");
  const [loading, setLoading] = useState(false);
  const [postalCodeLoading, setPostalCodeLoading] = useState(false);
  const [error, setError] = useState("");
  const autoConfirmedAddressRef = useRef("");

  async function resolveAddressPreview(nextAddress, autoConfirm = false) {
    const data = await previewLocation(nextAddress);
    setPreview(data);

    if (autoConfirm) {
      setConfirmedSignature(nextAddress);
      autoConfirmedAddressRef.current = nextAddress;
      onPreviewResolved(data);
      return;
    }

    onPreviewResolved(null);
  }

  async function handlePostalCodeLookup() {
    const normalizedPostalCode = normalizePostalCode(postalCode);

    if (normalizedPostalCode.length !== 8) {
      setError("Informe um CEP valido com 8 digitos.");
      return;
    }

    setPostalCodeLoading(true);
    setError("");

    try {
      const data = await lookupPostalCode(normalizedPostalCode);
      const suggestedAddress = data.suggestedAddress?.trim();
      const geocodingAddress = data.geocodingAddress?.trim() || suggestedAddress;

      if (suggestedAddress) {
        onAddressChange(suggestedAddress);
        await resolveAddressPreview(geocodingAddress, true);
        return;
      }

      setError("Nao foi possivel montar um endereco a partir deste CEP.");
    } catch (requestError) {
      setPreview(null);
      setConfirmedSignature("");
      autoConfirmedAddressRef.current = "";
      onPreviewResolved(null);
      setError(
        requestError.response?.data?.message || "Nao foi possivel buscar o CEP."
      );
    } finally {
      setPostalCodeLoading(false);
    }
  }

  useEffect(() => {
    const normalizedAddress = address.trim();

    if (normalizedAddress.length < 5) {
      setPreview(null);
      setConfirmedSignature("");
      autoConfirmedAddressRef.current = "";
      setError("");
      onPreviewResolved(null);
      return;
    }

    if (autoConfirmedAddressRef.current === normalizedAddress) {
      autoConfirmedAddressRef.current = "";
      return;
    }

    if (confirmedSignature && confirmedSignature !== normalizedAddress) {
      setConfirmedSignature("");
      onPreviewResolved(null);
    }

    const timeoutId = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        await resolveAddressPreview(normalizedAddress);
      } catch (requestError) {
        setPreview(null);
        onPreviewResolved(null);
        setError(
          requestError.response?.data?.message ||
            "Nao foi possivel localizar este endereco ainda."
        );
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [address, onPreviewResolved]);

  function handleConfirmLocation() {
    if (!preview) {
      return;
    }

    const signature = address.trim();
    setConfirmedSignature(signature);
    autoConfirmedAddressRef.current = "";
    onPreviewResolved(preview);
  }

  const isConfirmed = !!preview && confirmedSignature === address.trim();

  return (
    <div className="address-field">
      <div className="field-grid">
        <label className="field">
          <span>CEP</span>
          <input
            value={formatPostalCode(postalCode)}
            onChange={(event) => {
              onPostalCodeChange(normalizePostalCode(event.target.value));
              setError("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handlePostalCodeLookup();
              }
            }}
            placeholder="00000-000"
            inputMode="numeric"
            maxLength={9}
          />
        </label>

        <div className="field field--action">
          <span>Buscar endereco</span>
          <button
            className="ghost-button"
            onClick={handlePostalCodeLookup}
            type="button"
            disabled={postalCodeLoading}
          >
            {postalCodeLoading ? "Buscando CEP..." : "Preencher por CEP"}
          </button>
        </div>
      </div>

      <label className="field">
        <span>Endereco</span>
        <input
          value={address}
          onChange={(event) => onAddressChange(event.target.value)}
          placeholder="Digite o endereco do cliente"
          required
        />
      </label>

      <div className="location-status">
        {postalCodeLoading ? <p className="field-hint">Consultando CEP...</p> : null}
        {loading ? <p className="field-hint">Localizando endereco...</p> : null}
        {error ? <p className="feedback">{error}</p> : null}
        {preview && !isConfirmed ? (
          <p className="field-hint">
            Confira o mapa e clique em confirmar localizacao antes de salvar.
          </p>
        ) : null}
      </div>

      <div className="map-preview">
        {preview ? (
          <iframe
            className="map-preview__frame"
            src={preview.mapEmbedLink}
            title="Pre-visualizacao do endereco"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <div className="map-preview__fallback">
            <strong>Pre-visualizacao do local</strong>
            <span>
              Digite o endereco para localizar automaticamente o ponto de
              retirada.
            </span>
          </div>
        )}
      </div>

      {preview ? (
        <div className="location-actions">
          <button
            className="primary-button"
            onClick={handleConfirmLocation}
            type="button"
          >
            {isConfirmed ? "Localizacao confirmada" : "Confirmar localizacao"}
          </button>
          <a
            className="ghost-button"
            href={preview.mapViewLink}
            rel="noreferrer"
            target="_blank"
          >
            Ver local no mapa
          </a>
          <a
            className="secondary-button"
            href={preview.googleSearchLink}
            rel="noreferrer"
            target="_blank"
          >
            Abrir rota
          </a>
        </div>
      ) : null}

      {preview?.displayName ? (
        <p className="field-hint">
          {isConfirmed ? "Local confirmado:" : "Endereco localizado:"}{" "}
          {preview.displayName}
        </p>
      ) : null}
    </div>
  );
}
