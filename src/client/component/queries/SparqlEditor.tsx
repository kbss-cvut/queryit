import CodeMirror, { type BasicSetupOptions } from '@uiw/react-codemirror';
import { sparql } from 'codemirror-lang-sparql';

const SPARQL_EXTENSIONS = [sparql()];

const READ_ONLY_BASIC_SETUP: BasicSetupOptions = {
	lineNumbers: true,
	foldGutter: true,
	bracketMatching: true,
	highlightActiveLine: false,
	highlightActiveLineGutter: false,
	autocompletion: false,
	closeBrackets: false,
	dropCursor: false,
};

export interface SparqlEditorProps {
	value: string;
	readOnly?: boolean;
	maxHeight?: string;
	onChange?: (value: string) => void;
}

/**
 * CodeMirror 6 SPARQL editor supporting both read-only and editing modes.
 */
export function SparqlEditor({
	value,
	readOnly = false,
	maxHeight = '28rem',
	onChange,
}: SparqlEditorProps) {
	return (
		<div className="text-xs">
			<CodeMirror
				value={value}
				extensions={SPARQL_EXTENSIONS}
				readOnly={readOnly}
				editable={!readOnly}
				basicSetup={readOnly ? READ_ONLY_BASIC_SETUP : true}
				maxHeight={maxHeight}
				onChange={onChange}
			/>
		</div>
	);
}
